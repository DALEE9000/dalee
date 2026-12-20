// Fetch small groups on demand and share the request across hover, keyboard
// navigation and opening a book. Never load the full set of descriptions.
const requests = new Map()
export function loadDetails(id) {
  const part = id % 64
  if (!requests.has(part)) {
    const request = fetch('/shelf/details/' + part + '.json')
      .then(res => {
        if (!res.ok) throw new Error('Details unavailable')
        return res.json()
      })
      .catch(() => {
        requests.delete(part)
        return null
      })
    requests.set(part,request)
  }
  return requests.get(part).then(group => group?.[id])
}

// Render the source as text only, including when the publisher supplied HTML.
export function descriptionText(source) {
  return source
    .replace(/<br\s*\/?>/gi,'\n')
    .replace(/<\/p>/gi,'\n\n')
    .replace(/<\/?(?:p|strong|em|i|b)\b[^>]*>/gi,'')
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g,'$1')
    .replace(/\*\*([^*]+)\*\*/g,'$1')
    .replace(/&(?:amp|lt|gt|quot|apos|nbsp);/g, m => ({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&nbsp;':' '})[m])
    .replace(/\n{3,}/g,'\n\n').trim()
}
