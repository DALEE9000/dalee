// Static shell only. No API output is interpolated here.
export const markup = `<div class="sky">
<div class="bar"><h1>Library</h1><button id="reading" aria-expanded="false">Reading lists ＋</button><button id="sound" aria-label="Sound effects" aria-pressed="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M2 9h4V7h2V5h2V3h2v18h-2v-2H8v-2H6v-2H2Z"/><path class="wave" d="M14 8h2v2h2v4h-2v2h-2v-2h2v-4h-2Zm4-4h2v3h2v10h-2v3h-2v-3h2V7h-2Z"/><path class="cross" d="M14 8h2v2h2v2h-2v2h-2v2h2v-2h2v-2h2v2h2v2h-2v-2h-2v-2h2v-2h2V8h-2v2h-2v2h-2v-2h-2Z" fill-rule="evenodd"/></svg></button></div>
<div id="sources" hidden><p>My online addiction is perusing through bespoke libraries from think tanks and government organizations on niche public policy. Some of my recommendations for organizations you should follow for reading lists are:</p>
<div class="row"><a href="https://bookshop.org/shop/FAI" target="_blank">Foundation for American Innovation Bookshop ↗</a><a href="https://natolibguides.info/natolibrary" target="_blank">NATO Library ↗</a><a href="https://www.usni.org/press/books" target="_blank">United States Naval Institute ↗</a><a href="https://press.stripe.com/" target="_blank">Stripe Press ↗</a></div>
<button id="readingNow">Otherwise, check out what I'm reading! ↓</button></div>
<div class="hero"><p>One personal attribute my friends would universally agree on is I am a prolific reader.</p>
<button class="scene" aria-label="Ask the cat to find a book"><canvas id="observatory" width="184" height="92"></canvas><span class="cat-pet" aria-hidden="true"></span></button>
<div class="row"><button class="press" id="surprise"><svg viewBox="0 0 16 16" class="die" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M2 1H14V2H15V14H14V15H2V14H1V2H2ZM3 3V13H13V3Z M4 4H6V6H4ZM10 4H12V6H10ZM7 7H9V9H7ZM4 10H6V12H4ZM10 10H12V12H10Z"/></svg>Surprise me</button>
<div class="view-switch" role="group" aria-label="Library view">
<button type="button" data-view="shelves" aria-pressed="true"><svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M1 3h3v11H1zM5 1h3v13H5zM9 4h3v10H9zm4 1 2-1 3 9-2 1zM0 15h18v2H0z"/></svg>Shelves</button>
<button type="button" data-view="table" aria-pressed="false"><svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M1 2h16v3H1zM1 7h4v3H1zm6 0h10v3H7zM1 12h4v3H1zm6 0h10v3H7z"/></svg>Table</button>
</div>
<div class="shelf-options" role="group" aria-label="Shelves per page"><span>Rows</span><button type="button" data-rows="1" aria-label="1 shelf per page" aria-pressed="false">1</button><button type="button" data-rows="2" aria-label="2 shelves per page" aria-pressed="true">2</button><button type="button" data-rows="3" aria-label="3 shelves per page" aria-pressed="false">3</button><button type="button" data-rows="4" aria-label="4 shelves per page" aria-pressed="false">4</button></div></div>
</div></div>
<div class="cabinet">
<div id="tableScroll" tabindex="0" role="region" aria-label="Books" hidden>
<table aria-label="Library books">
<thead><tr><th scope="col"><button type="button" data-sort="0" aria-label="Restore reading order" title="Restore reading order">#</button></th>
<th scope="col"><button type="button" data-sort="1">Title</button></th>
<th scope="col"><button type="button" data-sort="2">Author</button></th>
<th scope="col"><button type="button" data-sort="3" aria-label="Publication year" title="Publication year">Year</button></th>
<th scope="col"><button type="button" data-sort="4">Pages</button></th>
<th scope="col"><button type="button" data-sort="5">Status</button></th></tr></thead>
<tbody></tbody></table>
</div>
<div class="post"></div><div class="post end"></div>
<div class="plank"><b></b><canvas class="vine" width="34" height="42" aria-hidden="true"></canvas></div>
<div class="books" id="topShelf"></div>
<div class="plank" id="middle"><b></b></div>
<div class="books" id="bottomShelf"></div>
<div class="plank" hidden><b></b></div><div class="books" hidden></div>
<div class="plank" hidden><b></b></div><div class="books" hidden></div>
<div id="empty" hidden><h2></h2><button class="press" id="reset">All books</button></div>
<div class="plank"><b></b></div>
<dialog class="veil" aria-labelledby="fullTitle"><div class="inspect"><div class="big"></div><div class="blurb"><h2 id="fullTitle"></h2><p id="author"></p><span class="data"></span><div id="bookCategories" role="group" aria-label="Categories"></div><div class="summary"><div id="description" tabindex="0" aria-label="Book description" hidden></div><button id="moreDesc" aria-label="Read more of this description" hidden>↓</button></div><div class="actions"><a id="hc" rel="noopener noreferrer" target="_blank">Hardcover ↗</a></div></div><button id="closeBook" aria-label="Return to shelf">×</button></div></dialog>
</div>
<div class="casefoot">
<label class="finder"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="8" r="6"/><path d="M12 12L18 18"/></svg><input type="search" id="search" placeholder="Title or author" aria-label="Search by title or author"></label>
<div class="paging"><button id="prev" aria-label="Previous page">←</button><label>Page <input id="shelfNo" aria-label="Page number" inputmode="numeric" size="3"> / <span id="pages"></span></label><button id="next" aria-label="Next page">→</button></div>
<button id="category" aria-haspopup="dialog" aria-controls="catalogDrawer"><svg width="26" height="25" viewBox="0 0 26 25" aria-hidden="true" shape-rendering="crispEdges"><path fill="#b68de2" d="M2 3h22v19H2z"/><path fill="#3b245a" d="M4 5h18v6H4zm0 8h18v7H4z"/><path fill="#875893" d="M5 6h16v4H5zm0 8h16v5H5z"/><path fill="#ffdc8b" d="M10 6h6v2h-6zm0 8h6v2h-6z"/><path fill="#e8c5ff" d="M2 2h22v2H2z"/></svg><span id="categoryName">Books I've Read</span><span class="catalog-arrow" aria-hidden="true">›</span></button></div>
<div class="count" role="status"></div>
<dialog id="catalogDrawer" aria-labelledby="catalogTitle">
<div class="drawer-head"><svg width="26" height="25" viewBox="0 0 26 25" aria-hidden="true" shape-rendering="crispEdges"><path fill="#b68de2" d="M2 3h22v19H2z"/><path fill="#3b245a" d="M4 5h18v6H4zm0 8h18v7H4z"/><path fill="#875893" d="M5 6h16v4H5zm0 8h16v5H5z"/><path fill="#ffdc8b" d="M10 6h6v2h-6zm0 8h6v2h-6z"/><path fill="#e8c5ff" d="M2 2h22v2H2z"/></svg><h2 id="catalogTitle">Select category</h2><button id="closeDrawer" aria-label="Close categories">×</button></div>
<label class="catalog-search"><svg width="19" height="19" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg><input type="search" id="findList" placeholder="Search categories" aria-label="Search categories"></label>
<div id="quickShelves"></div>
<div class="catalog-body">
<div id="subjects" role="group" aria-label="Subjects"></div>
<div id="listCards" role="group" aria-label="Lists"></div>
</div>
</dialog>
<canvas id="starscape" aria-hidden="true"></canvas>
`;
