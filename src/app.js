import env     from 'dotenv';
import fs      from 'fs';
import http    from 'http';
import https   from 'https';
import path    from 'path';

import app     from './config/express';
import utils   from './utils/utils';

const NODE_ENV = process.env.NODE_ENV || 'development';

env.config({
   path: path.join(__dirname, `../.env.${NODE_ENV}`)
});

let server = null;

if( NODE_ENV == 'production' ) {
   server = https.createServer(app);

   const privateKey = fs.readFileSync(path.resolve(__dirname, './gii360.com.mx.key'), 'utf8');
   const certificate = fs.readFileSync(path.resolve(__dirname, './gii360.com.mx.cert'), 'utf8');
   const credentials = { key: privateKey, cert: certificate };

   app.set('port', process.env.PORT);
   
   server = https.createServer(credentials, app);
   
   server.listen(app.get('port'), () => {
      utils.logger('success', 'app', 'listen', `Server listening on port ${app.get('port')}`);
      console.log(`ENVIRONMENT = ${NODE_ENV}`);
   });
} else {
   server = http.createServer(app);
   app.set('port', process.env.PORT);

   let port = app.get('port');
   server.listen(port, () => {
      utils.logger('success', 'app', 'listen', `Server listening on port ${app.get('port')}`);
      console.log(`ENVIRONMENT = ${NODE_ENV}`)
   });
   server.setTimeout(15 * 60 * 1000)
}

export default server;
