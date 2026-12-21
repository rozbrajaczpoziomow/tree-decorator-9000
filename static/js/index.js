const tree = document.getElementById('tree');

const images = [];

function loadData(data) {
	const shown = tree.childElementCount - 1;

	for(let i = shown + 1; i < data.length; ++i) {
		const {img, x, y, message} = data[i];
		const el = document.createElement('img');

		el.src = `img/${img}.png`;
		el.title = message;
		el.style.position = 'absolute';
		el.style.maxWidth = el.style.maxHeight = '100px';
		el.style.left = `${x}%`;
		el.style.top = `${y}%`;
		el.classList.add('ornament');
		el.draggable = false;
		// don't allow images too close to eachother by cancelling 'click' on already hanged ornaments
		el.addEventListener('click', ev => {
			ev.stopImmediatePropagation();
		});

		tree.appendChild(el);
	}
}

const ornamentPicker = document.getElementById('ornament-picker');

function createImages() {
	let first = true;
	for(const image of images) {
		const input = document.createElement('input');
		input.type = 'radio';
		input.name = 'ornament';
		input.id = `ornament-${image}`;
		input.checked = first;
		input.value = image;

		const img = document.createElement('img');
		img.src = `img/${image}.png`;
		img.draggable = false;
		img.style.maxWidth = img.style.maxHeight = '200px';

		const label = document.createElement('label');
		label.htmlFor = input.id;
		label.append(img);

		ornamentPicker.appendChild(label);
		ornamentPicker.appendChild(input);
		first = false;
	}
}

async function update() {
	const resp = await (await fetch('data')).json();
	loadData(resp.data);
	if(images.length === 0) {
		images.push(...resp.images);
		createImages();
	}
}

const addMessageDialogue = document.getElementById('add-message-dialogue');
const addMessageForm = document.getElementById('add-message-form');
const message = document.getElementById('message');
const cancelBtn = document.getElementById('cancel-btn');

tree.addEventListener('click', ev => {
	const rect = tree.getBoundingClientRect();
	const x = Math.max(0, (ev.clientX - rect.left - 50) / rect.width);
	const y = Math.max(0, (ev.clientY - rect.top - 50) / rect.height);
	addMessageDialogue.dataset.x = x.toString();
	addMessageDialogue.dataset.y = y.toString();
	addMessageDialogue.showModal();
});

addMessageForm.addEventListener('submit', async ev => {
	ev.preventDefault();
	// get all data
	const x = parseFloat(addMessageDialogue.dataset.x) * 100;
	const y = parseFloat(addMessageDialogue.dataset.y) * 100;
	const msg = message.value;
	const img = ornamentPicker.querySelector(':checked').value;

	// reset form back to default
	message.value = '';
	ornamentPicker.querySelector('input').checked = true;
	addMessageDialogue.close();

	// post to server
	const resp = await fetch('data', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({x, y, message: msg, img})
	});
	const json = await resp.json();
	if(!resp.ok) {
		alert(`Something went wrong\n${resp.status} ${resp.statusText} - ${json.reason}`);
		return;
	}

	loadData(json);
});

cancelBtn.addEventListener('click', () => {
	addMessageDialogue.close();
});

update();
setInterval(update, 1000); // refresh tree every second (less if the tab is unfocused)
