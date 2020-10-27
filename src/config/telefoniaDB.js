import env     from 'dotenv';
import path    from 'path';
import mariadb from 'mariadb';

const NODE_ENV = process.env.NODE_ENV || 'development';

env.config({
   path: path.join(__dirname,`../../.env.${NODE_ENV}`)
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