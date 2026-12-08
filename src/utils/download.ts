export function downloadFile(name: string, contents: string, type: string): void {
  const url = URL.createObjectURL(new Blob([contents], { type }))
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** A byte-order mark makes Excel read ñ and other accents correctly. */
export const downloadCsv = (name: string, csv: string) => downloadFile(name, `﻿${csv}`, 'text/csv;charset=utf-8')
