import type { AdventDay } from '~/data/days'

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

export function useVoucherCard() {
  function drawVoucherCard(day: AdventDay): HTMLCanvasElement {
    const w = 1080
    const h = 1350
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')!

    const bg = ctx.createLinearGradient(0, 0, w, h)
    bg.addColorStop(0, '#1c2420')
    bg.addColorStop(0.55, '#24302b')
    bg.addColorStop(1, '#2a1820')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    // Cadre or
    ctx.strokeStyle = 'rgba(196, 165, 116, 0.75)'
    ctx.lineWidth = 8
    ctx.strokeRect(48, 48, w - 96, h - 96)
    ctx.strokeStyle = 'rgba(224, 196, 138, 0.35)'
    ctx.lineWidth = 2
    ctx.strokeRect(72, 72, w - 144, h - 144)

    ctx.fillStyle = '#c4a574'
    ctx.font = '500 36px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText('CALENDRIER DE L’AVENT', w / 2, 160)

    ctx.fillStyle = 'rgba(243, 235, 224, 0.55)'
    ctx.font = '400 28px Georgia, serif'
    ctx.fillText(`Case ${day.day}`, w / 2, 220)

    ctx.fillStyle = '#e0c48a'
    ctx.font = 'italic 64px Georgia, serif'
    ctx.fillText('Bon pour', w / 2, 420)

    const voucher = day.voucher ?? ''
    ctx.fillStyle = '#f3ebe0'
    ctx.font = '600 54px Georgia, serif'
    const lines = wrapText(ctx, voucher, w - 200)
    const lineH = 70
    let y = 560
    for (const line of lines.slice(0, 6)) {
      ctx.fillText(line, w / 2, y)
      y += lineH
    }

    ctx.fillStyle = 'rgba(243, 235, 224, 0.45)'
    ctx.font = '400 32px Georgia, serif'
    ctx.fillText(day.title, w / 2, h - 160)

    ctx.fillStyle = 'rgba(196, 165, 116, 0.55)'
    ctx.font = '400 24px Georgia, serif'
    ctx.fillText('À utiliser quand tu veux', w / 2, h - 100)

    return canvas
  }

  async function canvasToFile(canvas: HTMLCanvasElement, day: number): Promise<File> {
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        b => (b ? resolve(b) : reject(new Error('PNG impossible'))),
        'image/png'
      )
    })
    return new File([blob], `bon-pour-case-${day}.png`, { type: 'image/png' })
  }

  function downloadFile(file: File) {
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.click()
    URL.revokeObjectURL(url)
  }

  const canShareFiles = computed(() => {
    if (!import.meta.client || typeof navigator === 'undefined') return false
    if (typeof navigator.share !== 'function') return false
    if (typeof navigator.canShare !== 'function') return true
    try {
      const probe = new File([new Blob(['x'], { type: 'image/png' })], 'x.png', {
        type: 'image/png'
      })
      return navigator.canShare({ files: [probe] })
    } catch {
      return false
    }
  })

  async function downloadVoucher(day: AdventDay) {
    if (!day.voucher) return
    const canvas = drawVoucherCard(day)
    const file = await canvasToFile(canvas, day.day)
    downloadFile(file)
  }

  async function shareVoucher(day: AdventDay) {
    if (!day.voucher) return
    const canvas = drawVoucherCard(day)
    const file = await canvasToFile(canvas, day.day)
    try {
      await navigator.share({
        files: [file],
        title: `Bon pour — case ${day.day}`,
        text: day.voucher
      })
    } catch (err) {
      // Annulation utilisateur : silencieux
      if (err instanceof DOMException && err.name === 'AbortError') return
      downloadFile(file)
    }
  }

  return {
    canShareFiles,
    downloadVoucher,
    shareVoucher
  }
}
