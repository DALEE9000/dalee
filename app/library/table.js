import { ownershipList } from './catalog'

export const tablePageSize = 50

// Creation is bounded to one page. Only opening a book fetches its details.
export function makeTable(root, lists, labels, inspect, refresh) {
  const scroll = root.querySelector('#tableScroll')
  const body = scroll.querySelector('tbody')
  const headers = [...scroll.querySelectorAll('[data-sort]')]
  const collator = new Intl.Collator('en', {numeric:true, sensitivity:'base'})
  let column = 0
  let direction = 1

  function sortBy(next) {
    if (next && next === column && direction === -1) next = 0
    direction = next && next === column ? -1 : 1
    column = next
    for (const button of headers) {
      const th = button.parentElement
      if (column && Number(button.dataset.sort) === column)
        th.setAttribute('aria-sort', direction === 1 ? 'ascending' : 'descending')
      else th.removeAttribute('aria-sort')
    }
  }
  for (const button of headers) button.onclick = () => {
    sortBy(Number(button.dataset.sort))
    refresh()
  }

  function order(books) {
    if (!column) return books
    return books.slice().sort((a,b) => {
      const x = a[column], y = b[column]
      if (column === 5) return direction * collator.compare(labels[x],labels[y])
      if (!x || !y) return Number(!x) - Number(!y)
      return direction * collator.compare(x,y)
    })
  }

  // Anchor on the first visible book when switching layouts, even partway
  // through a table page. Keep scrolling local to the table.
  function firstVisible() {
    const edge = scroll.getBoundingClientRect().top + scroll.querySelector('thead').offsetHeight
    for (const row of body.rows) {
      if (row.getBoundingClientRect().bottom > edge + 1) return Number(row.querySelector('button').dataset.id)
    }
  }

  function fill(items, start, anchor) {
    const rows = document.createDocumentFragment()
    items.forEach(([id,title,author,year,pages,status,categories],i) => {
      const row = document.createElement('tr')
      row.insertCell().textContent = (start+i+1).toLocaleString('en-US')
      const titleCell = row.insertCell()
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'table-book'
      button.dataset.id = id
      button.textContent = title
      if (categories.some(k => ownershipList(lists[k]))) {
        button.dataset.owned = 'true'
        button.setAttribute('aria-label',title + ' · Owned')
        button.title = 'Owned'
      }
      const byline = document.createElement('span')
      byline.textContent = author
      titleCell.append(button,byline)
      for (const text of [author,year,pages?.toLocaleString('en-US'),labels[status]]) {
        row.insertCell().textContent = text && text !== '0' ? text : '—'
      }
      rows.append(row)
    })
    body.replaceChildren(rows)
    const target = body.rows[items.indexOf(anchor)]
    scroll.scrollTop = target ? target.offsetTop - body.offsetTop : 0
  }
  body.onclick = event => {
    const row = event.target.closest('tr')
    if (!row || (event.detail && !window.getSelection()?.isCollapsed)) return
    inspect(row.querySelector('.table-book'))
  }
  return {fill, order, firstVisible, reset:() => sortBy(0)}
}
