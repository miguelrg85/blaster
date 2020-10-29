import env     from 'dotenv';
import fs      from 'fs';
import mariadb from 'mariadb';
import path    from 'path';

const NODE_ENV = process.env.NODE_ENV || 'development';

env.config({
   path: `./.env.${NODE_ENV}`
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
