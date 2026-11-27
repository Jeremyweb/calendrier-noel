<script setup lang="ts">
import { DoubleSide, CanvasTexture, LinearFilter, type Object3D } from "three";
const props = defineProps<{
  opened: number[];
  unlocked: (day: number) => boolean;
}>();

const emit = defineEmits<{
  select: [day: number];
}>();

const COLS = 5;
const ROWS = 5;
const DOOR_W = 1.55;
const DOOR_H = 1.7;
const GAP_X = 0.18;
const GAP_Y = 0.18;
const DEPTH = 0.11;
const CENTER_SLOT = 12;
/** Le 25 ≈ 2 cases : plus large, voisines de la rangée un peu resserrées */
const W_25 = 1.9;
const W_SIDE = (5 - W_25) / 4;
const LAYOUT_SEED = 2026;

const boardW = COLS * DOOR_W + (COLS + 1) * GAP_X;
const boardH = ROWS * DOOR_H + (ROWS + 1) * GAP_Y;
const pitchX = DOOR_W + GAP_X;
const pitchY = DOOR_H + GAP_Y;

type Accent = "forest" | "burgundy" | "gold" | "ivory";

const accentHex: Record<Accent, string> = {
  forest: "#3f5a4a",
  burgundy: "#6e3340",
  gold: "#9a7d52",
  ivory: "#c4b39a",
};

const ACCENTS: Accent[] = ["forest", "burgundy", "gold", "ivory"];
/** Seed dédié aux couleurs (indépendant du mélange des numéros) */
const COLOR_SEED = 4242;

type DoorState = {
  day: number;
  accent: Accent;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  texture: CanvasTexture;
  openProgress: number;
  targetOpen: number;
  hover: boolean;
  glow: number;
};

const doors = ref<DoorState[]>([]);
const ready = ref(false);
const pivotObjects = new Map<number, Object3D>();
const todayDay = ref<number | null>(null);

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleDays1to24(): number[] {
  const rand = mulberry32(LAYOUT_SEED);
  const others = Array.from({ length: 24 }, (_, i) => i + 1);
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [others[i], others[j]] = [others[j]!, others[i]!];
  }
  return others;
}

function buildDayGrid(): number[] {
  const shuffled = shuffleDays1to24();
  const grid = new Array<number>(25);
  let k = 0;
  for (let i = 0; i < 25; i++) {
    grid[i] = i === CENTER_SLOT ? 25 : shuffled[k++]!;
  }
  return grid;
}

/** Palette équilibrée + placement anti-voisins (même couleur rare côte à côte). */
function buildAccentGrid(): Accent[] {
  const rand = mulberry32(COLOR_SEED);
  // 7/6/6/6 → 25 cases
  const pool: Accent[] = [
    ...Array(7).fill("forest"),
    ...Array(6).fill("burgundy"),
    ...Array(6).fill("gold"),
    ...Array(6).fill("ivory"),
  ] as Accent[];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }

  const grid = new Array<Accent | null>(25).fill(null);
  const order = Array.from({ length: 25 }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }

  const neighborIndexes = (slot: number) => {
    const col = slot % COLS;
    const row = Math.floor(slot / COLS);
    const out: number[] = [];
    if (col > 0) out.push(slot - 1);
    if (col < COLS - 1) out.push(slot + 1);
    if (row > 0) out.push(slot - COLS);
    if (row < ROWS - 1) out.push(slot + COLS);
    return out;
  };

  for (const slot of order) {
    const forbidden = new Set(
      neighborIndexes(slot)
        .map((i) => grid[i])
        .filter((a): a is Accent => a != null),
    );
    let pick = pool.findIndex((a) => !forbidden.has(a));
    if (pick < 0) pick = 0;
    grid[slot] = pool.splice(pick, 1)[0]!;
  }

  return grid as Accent[];
}

/** Largeurs normalisées par rangée (somme = 5), puis mises à l’échelle du plateau. */
function rowWidthFactors(row: number): number[] {
  if (row === 2) return [W_SIDE, W_SIDE, W_25, W_SIDE, W_SIDE];
  return [1, 1, 1, 1, 1];
}

function layoutMetrics(row: number) {
  const factors = rowWidthFactors(row);
  const unit = (boardW - (COLS + 1) * GAP_X) / 5;
  const widths = factors.map((f) => f * unit);
  const y = boardH / 2 - GAP_Y - DOOR_H / 2 - row * pitchY;
  const xs: number[] = [];
  let cursor = -boardW / 2 + GAP_X;
  for (const w of widths) {
    xs.push(cursor + w / 2);
    cursor += w + GAP_X;
  }
  return { widths, xs, y };
}

function makeNumberTexture(
  day: number,
  accent: Accent,
  locked: boolean,
  opened: boolean,
  /** « Revoir » sur la face avant (cases des jours passés) */
  showFrontRevoir: boolean,
  wide = false,
) {
  const canvas = document.createElement("canvas");
  canvas.width = wide ? 480 : 256;
  canvas.height = 288;
  const ctx = canvas.getContext("2d")!;

  const base = accentHex[accent] ?? "#3f5a4a";

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, shade(base, 18));
  grad.addColorStop(0.55, base);
  grad.addColorStop(1, shade(base, -22));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Liseré intérieur
  ctx.strokeStyle =
    day === 25 || opened
      ? "rgba(232,205,150,0.85)"
      : "rgba(232,214,180,0.45)";
  ctx.lineWidth = day === 25 ? 12 : 8;
  ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);

  if (day === 25) {
    ctx.strokeStyle = "rgba(232,205,150,0.35)";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);
  }

  ctx.fillStyle = locked && !opened ? "rgba(243,235,224,0.55)" : "#f6efe4";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;

  if (showFrontRevoir) {
    ctx.font = wide ? "600 118px Georgia, serif" : "600 108px Georgia, serif";
    ctx.fillText(String(day), canvas.width / 2, canvas.height / 2 - 4);
    ctx.shadowColor = "transparent";

    const blur = document.createElement("canvas");
    blur.width = canvas.width;
    blur.height = canvas.height;
    const bctx = blur.getContext("2d")!;
    bctx.filter = "blur(7px)";
    bctx.drawImage(canvas, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(blur, 0, 0);

    ctx.fillStyle = "rgba(12, 10, 11, 0.38)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const btnW = wide ? 240 : 176;
    const btnH = 50;
    const btnX = (canvas.width - btnW) / 2;
    const btnY = (canvas.height - btnH) / 2;
    ctx.fillStyle = "rgba(28, 24, 22, 0.92)";
    ctx.strokeStyle = "rgba(232, 205, 150, 0.9)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, btnH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f6efe4";
    ctx.font = "600 26px Georgia, serif";
    ctx.fillText("Revoir", canvas.width / 2, btnY + btnH / 2 + 1);
  } else {
    ctx.font = wide ? "600 128px Georgia, serif" : "600 118px Georgia, serif";
    ctx.fillText(String(day), canvas.width / 2, canvas.height / 2 - 4);
    ctx.shadowColor = "transparent";

    if (locked && !opened) {
      ctx.fillStyle = "rgba(8,12,10,0.32)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
}

function makeRevoirTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 288;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#1c1416";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const btnW = 168;
  const btnH = 48;
  const btnX = (canvas.width - btnW) / 2;
  const btnY = (canvas.height - btnH) / 2 + 8;

  ctx.fillStyle = "rgba(196,165,116,0.16)";
  ctx.strokeStyle = "rgba(224,196,138,0.7)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(btnX, btnY, btnW, btnH, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(243,235,224,0.92)";
  ctx.font = "600 26px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Revoir", canvas.width / 2, btnY + btnH / 2);

  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
}

const revoirTexture = shallowRef<CanvasTexture | null>(null);

function shade(hex: string, amount: number) {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((n >> 16) & 255) + amount));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amount));
  const b = Math.min(255, Math.max(0, (n & 255) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

const closeTimers = new Map<number, ReturnType<typeof setTimeout>>();

/** Ouverte toute la journée J ; refermée dès le lendemain */
function staysOpenToday(day: number) {
  return props.opened.includes(day) && todayDay.value === day;
}

function showFrontRevoir(day: number) {
  return props.opened.includes(day) && !staysOpenToday(day);
}

function refreshDoorVisual(door: DoorState) {
  const opened = props.opened.includes(door.day);
  const keepOpen = staysOpenToday(door.day);
  if (keepOpen) {
    door.targetOpen = 1;
    const t = closeTimers.get(door.day);
    if (t) {
      clearTimeout(t);
      closeTimers.delete(door.day);
    }
  } else if (!closeTimers.has(door.day)) {
    door.targetOpen = 0;
  }
  door.texture.dispose();
  door.texture = makeNumberTexture(
    door.day,
    door.accent,
    !props.unlocked(door.day),
    opened,
    showFrontRevoir(door.day),
    door.day === 25,
  );
}

function layoutDoors() {
  const grid = buildDayGrid();
  const accents = buildAccentGrid();
  const list: DoorState[] = [];

  for (let slot = 0; slot < 25; slot++) {
    const day = grid[slot]!;
    const accent = accents[slot]!;
    const col = slot % COLS;
    const row = Math.floor(slot / COLS);
    const { widths, xs, y } = layoutMetrics(row);
    const isHero = day === 25;
    const opened = props.opened.includes(day);
    const keepOpen = staysOpenToday(day);

    list.push({
      day,
      accent,
      x: xs[col]!,
      y,
      z: isHero ? 0.13 : 0.08,
      w: widths[col]!,
      h: DOOR_H,
      texture: makeNumberTexture(
        day,
        accent,
        !props.unlocked(day),
        opened,
        showFrontRevoir(day),
        isHero,
      ),
      openProgress: keepOpen ? 1 : 0,
      targetOpen: keepOpen ? 1 : 0,
      hover: false,
      glow: 0,
    });
  }

  doors.value = list;
}

watch(
  () => props.opened.slice(),
  () => {
    for (const door of doors.value) refreshDoorVisual(door);
  },
);

onMounted(() => {
  const config = useRuntimeConfig();
  const route = useRoute();
  const demo =
    config.public.demoMode ||
    route.query.demo === "1" ||
    route.query.demo === "true";

  todayDay.value = getTodaysAdventDay();
  if (todayDay.value == null && demo) {
    const { day } = getParisParts();
    if (day >= 1 && day <= 25) todayDay.value = day;
  }

  revoirTexture.value = makeRevoirTexture();
  layoutDoors();
  ready.value = true;
});

onBeforeUnmount(() => {
  for (const door of doors.value) door.texture.dispose();
  revoirTexture.value?.dispose();
  for (const t of closeTimers.values()) clearTimeout(t);
  closeTimers.clear();
  document.body.style.cursor = "default";
});

function isRevealed(day: number) {
  return props.opened.includes(day);
}

function isToday(day: number) {
  return todayDay.value === day;
}

function frontEmissive(door: DoorState) {
  if (isToday(door.day) && !isRevealed(door.day)) return "#c4a574";
  if (door.hover) return "#3a2a18";
  return "#000000";
}

function frontEmissiveIntensity(door: DoorState) {
  let intensity = 0;
  if (door.hover) intensity = Math.max(intensity, 0.28);
  if (isToday(door.day) && !isRevealed(door.day)) {
    intensity = Math.max(intensity, door.glow);
  }
  return intensity;
}

function onPivotReady(day: number, obj: Object3D | null) {
  if (obj) pivotObjects.set(day, obj);
  else pivotObjects.delete(day);
}

const { onBeforeRender } = useLoop();

onBeforeRender(() => {
  const t = performance.now() * 0.0018;
  const pulse = 0.1 + (Math.sin(t) * 0.5 + 0.5) * 0.12;

  for (const door of doors.value) {
    const diff = door.targetOpen - door.openProgress;
    if (Math.abs(diff) > 0.001) door.openProgress += diff * 0.12;
    else door.openProgress = door.targetOpen;

    door.glow = isToday(door.day) && !isRevealed(door.day) ? pulse : 0;

    const pivot = pivotObjects.get(door.day);
    if (pivot) pivot.rotation.y = -door.openProgress * Math.PI * 0.72;
  }
});

function playOpenThenClose(day: number) {
  const door = doors.value.find((d) => d.day === day);
  if (!door) return;
  const prev = closeTimers.get(day);
  if (prev) clearTimeout(prev);
  door.targetOpen = 1;
  closeTimers.set(
    day,
    setTimeout(() => {
      door.targetOpen = 0;
      closeTimers.delete(day);
    }, 780),
  );
}

function onDoorClick(day: number) {
  const firstOpen = !isRevealed(day);
  emit("select", day);
  if (!firstOpen) return;
  // Jour J : reste ouverte ; sinon ouvre puis referme
  if (isToday(day)) {
    const door = doors.value.find((d) => d.day === day);
    if (door) door.targetOpen = 1;
  } else {
    playOpenThenClose(day);
  }
}

function onPointer(day: number, hovering: boolean) {
  const door = doors.value.find((d) => d.day === day);
  if (door) door.hover = hovering;
  document.body.style.cursor = hovering ? "pointer" : "default";
}

/** Empêche les décors d’intercepter les clics */
function noRaycast(obj: Object3D | null) {
  if (obj) obj.raycast = () => {};
}

/** Mobile portrait : FOV vertical → plateau trop large → on recule la caméra */
const cameraZ = ref(15.2)
const cameraFov = ref(40)
const minDistance = ref(9)
const maxDistance = ref(20)

function updateCameraForViewport() {
  const w = window.innerWidth
  if (w <= 480) {
    cameraZ.value = 19.5
    cameraFov.value = 38
    minDistance.value = 14
    maxDistance.value = 24
  } else if (w <= 640) {
    cameraZ.value = 18
    cameraFov.value = 39
    minDistance.value = 12
    maxDistance.value = 22
  } else {
    cameraZ.value = 15.2
    cameraFov.value = 40
    minDistance.value = 9
    maxDistance.value = 20
  }
}

onMounted(() => {
  updateCameraForViewport()
  window.addEventListener('resize', updateCameraForViewport)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateCameraForViewport)
})
</script>

<template>
  <TresPerspectiveCamera :position="[0, 0.15, cameraZ]" :fov="cameraFov" />
  <OrbitControls
    make-default
    :enable-damping="true"
    :damping-factor="0.08"
    :min-distance="minDistance"
    :max-distance="maxDistance"
    :min-polar-angle="Math.PI / 3.1"
    :max-polar-angle="Math.PI / 1.7"
    :min-azimuth-angle="-0.5"
    :max-azimuth-angle="0.5"
    :target="[0, 0, 0]"
  />

  <TresAmbientLight :intensity="0.5" />
  <TresDirectionalLight
    :position="[6, 10, 8]"
    :intensity="1.25"
    color="#fff2df"
  />
  <TresDirectionalLight
    :position="[-6, 4, 4]"
    :intensity="0.32"
    color="#8a3d4c"
  />
  <TresPointLight :position="[0, -2, 6]" :intensity="0.35" color="#c4a574" />

  <!-- Socle arrière -->
  <TresMesh :position="[0, 0, -0.38]" :ref="(el: any) => noRaycast(el)">
    <TresBoxGeometry :args="[boardW + 0.55, boardH + 0.55, 0.3]" />
    <TresMeshStandardMaterial
      color="#2a1018"
      :roughness="0.9"
      :metalness="0.05"
    />
  </TresMesh>

  <!-- Filet or UNIQUEMENT en bordure (derrière le fond rouge) -->
  <TresMesh :position="[0, 0, -0.24]" :ref="(el: any) => noRaycast(el)">
    <TresBoxGeometry :args="[boardW + 0.7, boardH + 0.7, 0.1]" />
    <TresMeshStandardMaterial
      color="#c4a574"
      :roughness="0.45"
      :metalness="0.45"
    />
  </TresMesh>

  <!-- Fond visible ENTRE les cases (c’était le marron) — pas les portes -->
  <TresMesh :position="[0, 0, -0.14]" :ref="(el: any) => noRaycast(el)">
    <TresBoxGeometry :args="[boardW + 0.1, boardH + 0.1, 0.12]" />
    <TresMeshStandardMaterial
      color="#6b1f32"
      :roughness="0.78"
      :metalness="0.08"
    />
  </TresMesh>

  <template v-if="ready">
    <TresMesh
      v-for="door in doors"
      :key="`slot-${door.day}`"
      :position="[door.x, door.y, -0.1]"
      :ref="(el: any) => noRaycast(el)"
    >
      <TresBoxGeometry :args="[door.w * 0.96, door.h * 0.96, 0.1]" />
      <TresMeshStandardMaterial color="#140e10" :roughness="1" />
    </TresMesh>

    <TresGroup
      v-for="door in doors"
      :key="door.day"
      :position="[door.x - door.w / 2, door.y, door.z]"
      :ref="(el: any) => onPivotReady(door.day, el)"
    >
      <TresGroup :position="[door.w / 2, 0, 0]">
        <TresMesh
          @click="() => onDoorClick(door.day)"
          @pointerenter="() => onPointer(door.day, true)"
          @pointerleave="() => onPointer(door.day, false)"
        >
          <TresBoxGeometry :args="[door.w, door.h, DEPTH]" />
          <TresMeshStandardMaterial
            :map="door.texture"
            :roughness="0.68"
            :metalness="0.1"
            :emissive="frontEmissive(door)"
            :emissive-intensity="frontEmissiveIntensity(door)"
          />
        </TresMesh>
        <!-- Intérieur : « Revoir » tant que c’est le jour J (porte ouverte) -->
        <TresMesh
          :position="[0, 0, -DEPTH / 2 - 0.01]"
          :rotation="[0, Math.PI, 0]"
          @click.stop="() => staysOpenToday(door.day) && onDoorClick(door.day)"
          @pointerenter="() => staysOpenToday(door.day) && onPointer(door.day, true)"
          @pointerleave="() => onPointer(door.day, false)"
        >
          <TresPlaneGeometry :args="[door.w * 0.92, door.h * 0.92]" />
          <TresMeshStandardMaterial
            :map="staysOpenToday(door.day) ? (revoirTexture ?? undefined) : undefined"
            :color="staysOpenToday(door.day) && revoirTexture ? '#ffffff' : '#2a1c1e'"
            :side="DoubleSide"
            :roughness="0.9"
            :emissive="door.hover && staysOpenToday(door.day) ? '#3a2a18' : '#000000'"
            :emissive-intensity="door.hover && staysOpenToday(door.day) ? 0.35 : 0"
          />
        </TresMesh>
      </TresGroup>
    </TresGroup>
  </template>
</template>
