export function parseStickerInput(input: string): number[] {
  if (!input || input.trim() === '') return []
  
  const results = new Set<number>()
  // Normalize separators: replace commas, semicolons, newlines, and tabs with spaces
  const normalized = input.replace(/[,;\n\t]/g, ' ')
  
  // Split by whitespace
  const tokens = normalized.split(/\s+/)
  
  for (let token of tokens) {
    token = token.trim()
    if (!token) continue
    
    // Check for range e.g. "100-110"
    if (/^\d+-\d+$/.test(token)) {
      const [startStr, endStr] = token.split('-')
      const start = parseInt(startStr, 10)
      const end = parseInt(endStr, 10)
      
      if (!isNaN(start) && !isNaN(end) && start <= end) {
        // Enforce max limit of range to avoid massive loops, and valid sticker numbers 1 to 999
        const actualStart = Math.max(1, start)
        const actualEnd = Math.min(999, Math.min(end, start + 1000))
        for (let i = actualStart; i <= actualEnd; i++) {
          results.add(i)
        }
      }
    } 
    // Check for single number e.g. "142"
    else if (/^\d+$/.test(token)) {
      const num = parseInt(token, 10)
      if (!isNaN(num) && num >= 1 && num <= 999) {
        results.add(num)
      }
    }
    // Else it's garbage text, just ignore
  }
  
  // Return sorted array
  return Array.from(results).sort((a, b) => a - b)
}

export function parseStickerInputWithQuantities(input: string, baseQuantity: number = 1): { number: number, quantity: number }[] {
  const numbers = parseStickerInput(input)
  return numbers.map(number => ({ number, quantity: baseQuantity }))
}
