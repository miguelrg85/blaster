import env     from 'dotenv';
import fs      from 'fs';
import http    from 'http';
import path    from 'path';

import app     from './config/express';
import utils   from './utils/utils';

const NODE_ENV = process.env.NODE_ENV || 'development';

env.config({
   path: path.join(__dirname, `../.env.${NODE_ENV}`)
});

const server = http.createServer(app);

   app.set('port', process.env.PORT);

   server.listen(app.get('port'), () => {
      utils.logger('success', 'app', 'listen', `Server listening on port ${app.get('port')}`);
      console.log(`ENVIRONMENT = ${NODE_ENV}`)
   });

   server.setTimeout(15 * 60 * 1000)
}

export default server;
