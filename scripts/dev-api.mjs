import app from "../backend/app.js";

const port = Number(process.env.API_PORT || 8787);
app.listen(port, () => console.log(`api on http://localhost:${port}`));
