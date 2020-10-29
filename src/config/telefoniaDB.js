import env     from 'dotenv';
import fs      from 'fs';
import mariadb from 'mariadb';
import path    from 'path';

const NODE_ENV = process.env.NODE_ENV || 'development';

env.config({
   path: `./.env.${NODE_ENV}`
});

const pool = mariadb.createPool({   
   host:       process.env.TELEFONIA_HOST,
   user:       process.env.TELEFONIA_USER,
   password:   process.env.TELEFONIA_PASS,
   port:       process.env.TELEFONIA_PORT,
   database:   process.env.TELEFONIA_DB,
   dateStrings: true,
   multipleStatements: true
});

export default pool;
