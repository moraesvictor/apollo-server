import * as dotenv from 'dotenv';
import { startServer } from './server.js';

//Instanciar dotEnv junto ao apollo acaba sendo mais proveitoso que apenas
//no package.json e evitou alguns bugs...
dotenv.config();

startServer({ port: Number(process.env.PORT) || 4003 }).then(({ url }) =>
  console.log(`Server listening ${url}`),
);
