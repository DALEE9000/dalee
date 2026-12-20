// Keep the seven original groupings. A search always spans all 120 lists.
const subjects = ['Economics','History','Politics','Law','Philosophy','Literature','Other']
const subjectOf = name => subjects.find(s => name.startsWith(s + ' ')) || 'Other'
const normalize = value => value.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'')

function button(label, count, pressed, onClick, hint) {
  const b = document.createElement('button')
  const title = document.createElement('span')
  const total = document.createElement('span')
  title.textContent = label
  total.textContent = count.toLocaleString('en-US')
  total.className = 'book-total'
  b.append(title, total)
  if (hint) b.title = hint
  b.setAttribute('aria-pressed', String(pressed))
  b.onclick = onClick
  return b
}

// Link each real Hardcover list to the same filter as the category drawer.
export const ownershipList = name => name === 'Books I Own' || name === 'Owned'
export function showBookCategories(container, ids, lists, select) {
  const ownership = i => ownershipList(lists[i])
  const sorted = [...new Set(ids)].filter(i => !ownership(i))
  const owned = ids.find(ownership)
  if (owned !== undefined) sorted.push(owned)
  container.replaceChildren(...sorted.map(i => {
    const name = lists[i]
    const subject = subjectOf(name)
    const item = document.createElement('button')
    item.type = 'button'
    item.dataset.list = String(i)
    item.setAttribute('aria-label',name)
    if (subject === 'Other') {
      item.textContent = name
    } else {
      const group = document.createElement('strong')
      group.textContent = subject
      item.append(group, ' ', name.slice(subject.length + 1))
    }
    if (ownership(i)) item.className = 'owned'
    item.onclick = () => select(String(i))
    return item
  }))
  if (!sorted.length) container.textContent = 'Uncategorized'
}

export function makeCatalog(root, books, lists, choose) {
  const find = id => root.querySelector('#' + id)
  const trigger = find('category')
  const drawer = find('catalogDrawer')
  const input = find('findList')
  const topics = find('subjects')
  const quick = find('quickShelves')
  const cards = find('listCards')
  const sizes = Array(lists.length).fill(0)
  const counts = {all: books.length, s1:0, s2:0, s3:0}
  const labels = {all:'All books',s2:'Currently Reading',s3:"Books I've Read",s1:'To read'}
  for (const book of books) {
    if (book[5]) counts['s' + book[5]]++
    for (const i of book[6]) sizes[i]++
  }
  const entries = lists.map((name,i) => ({name,id:String(i),subject:subjectOf(name),key:normalize(name)}))
  let selected = 'all'
  let subject = subjects[0]

  function update(value) {
    selected = value
    const label = labels[value] || lists[Number(value)]
    const count = counts[value] ?? sizes[Number(value)]
    find('categoryName').textContent = label + ' · ' + count.toLocaleString('en-US')
    trigger.setAttribute('aria-label', 'Select category, ' + label)
    trigger.title = label
  }
  function pick(id) {
    drawer.close()
    choose(id)
    // Keep the selection and at least the first row in view after filtering.
    root.querySelector('.cabinet').scrollIntoView({block:'nearest'})
  }
  function renderLists() {
    const q = normalize(input.value)
    const matches = entries.filter(e => q ? e.key.includes(q) : e.subject === subject)
    cards.replaceChildren(...matches.map(e => {
      const short = q || subject === 'Other' ? e.name : e.name.slice(subject.length + 1)
      return button(short, sizes[Number(e.id)], selected === e.id, () => pick(e.id), e.name)
    }))
    if (!matches.length) {
      const message = document.createElement('p')
      message.textContent = 'No matching categories'
      message.setAttribute('role','status')
      cards.append(message)
    }
    cards.scrollTop = 0
    for (const b of topics.children) b.setAttribute('aria-pressed',String(!q && b.dataset.subject === subject))
  }
  function open() {
    input.value = ''
    subject = entries[Number(selected)]?.subject || subject
    quick.replaceChildren(...Object.keys(labels).map(id =>
      button(labels[id], counts[id], id === selected, () => pick(id))))
    topics.replaceChildren(...subjects.map(s => {
      const b = button(s,entries.filter(e => e.subject === s).length,s === subject,() => {
        subject = s
        input.value = ''
        renderLists()
      })
      b.dataset.subject = s
      return b
    }))
    renderLists()
    drawer.showModal()
    drawer.scrollTop = 0
    cards.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
    if (matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true})
  }
  input.oninput = renderLists
  input.onkeydown = event => {
    if (event.key === 'Enter') { event.preventDefault(); cards.querySelector('button')?.click() }
    if (event.key === 'ArrowDown') { event.preventDefault(); cards.querySelector('button')?.focus() }
  }
  trigger.onclick = open
  find('closeDrawer').onclick = () => drawer.close()
  drawer.onclick = e => {
    if (e.target !== drawer) return
    const r = drawer.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) drawer.close()
  }
  drawer.onclose = () => trigger.focus({preventScroll:true})
  return update
}
