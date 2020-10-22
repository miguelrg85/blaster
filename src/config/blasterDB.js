import env     from 'dotenv';
import path    from 'path';
import mariadb from 'mariadb';

const NODE_ENV = process.env.NODE_ENV || 'development';

env.config({
   path: path.join(__dirname,`../../.env.${NODE_ENV}`)
});

const pool = mariadb.createPool({   
   host:       process.env.BLASTER_HOST,
   user:       process.env.BLASTER_USER,
   password:   process.env.BLASTER_PASS,
   port:       process.env.BLASTER_PORT,
   database:   process.env.BLASTER_DB,
   dateStrings: true
});

export default pool;