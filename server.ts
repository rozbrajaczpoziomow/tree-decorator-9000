import express from 'express';

const app = express();
app.disable('x-powered-by');
app.use(express.json());

// reverse proxy
app.set('trust proxy');
app.use((req, res, next) => {
	if(req.url.startsWith('/tree'))
		req.url = req.url.substring('/tree'.length);

	if(req.url.length == 0)
		req.url = '/';

	next();
});

type Data = {img: string; x: number; y: number; message: string;}[];

const data: Data = [];
try {
	data.push(...JSON.parse(Deno.readTextFileSync('data.json')));
} catch {}

app.get('/data', (req, res) => {
	res.append('Content-Type', 'application/json');
	res.send(JSON.stringify({data, images}));
});

const images = ['gift', 'nfc', 'ram', 'usb'];

app.post('/data', (req, res) => {
	const body = req.body;
	res.append('Content-Type', 'application/json');
	if(
		typeof body.img != 'string' || !images.includes(body.img) ||
		typeof body.x != 'number' || !Number.isFinite(body.x) || body.x < 0 || body.x > 100 ||
		typeof body.y != 'number' || !Number.isFinite(body.y) || body.y < 0 || body.y > 100 ||
		typeof body.message != 'string' || body.message.length < 1 || body.message.length > 200) {
		res.status(400);
		res.send(JSON.stringify({reason: 'validation failed'}));
		return;
	}
	data.push({img: body.img, x: body.x, y: body.y, message: body.message});
	res.send(JSON.stringify(data));
	Deno.writeTextFileSync('data.json', JSON.stringify(data));
	console.log(`${Date.now()} ornament added, now there's ${data.length}`);
});

app.use(express.static('static'));

const port = parseInt(process.env.PORT ?? '8001', 10);
app.listen(port, () => {
	console.log(`Listening on http://127.0.0.1:${port}`);
});
