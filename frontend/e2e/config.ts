// CI sets the FRONTEND_PORT and BACKEND_PORT environment variables
const backendPort = process.env.BACKEND_PORT ?? "3001";
const backendUrl = `http://localhost:${backendPort}`;
const frontendPort = process.env.FRONTEND_PORT ?? "5173";
const frontendUrl = `http://localhost:${frontendPort}`;

export { backendPort, backendUrl, frontendPort, frontendUrl };
