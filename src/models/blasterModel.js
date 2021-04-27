import blasterDB  from '../config/blasterDB';
import telefonia  from '../config/telefoniaDB';
import utils      from '../utils/utils';

class BlasterClass {
   constructor() {}

   getCids = async (idUser) => {
      let conn = null;
      try {
         const query = `SELECT idCid, callerid FROM callerids WHERE idUser = ${idUser}`;
         conn = await blasterDB.getConnection();
         const cids = await conn.query(query);
         conn.end();

         if(cids.length > 0) {
            delete cids.meta;
            return cids;
         }

         return cids;
      } catch (error) {
         utils.logger('error', 'blasterModel', 'getCids', error);
         throw error;
      } finally {
         if( conn ) {
            conn.end();
         }
      }
   }
   
   getAsteriskContexts = async (idUser) => {
      let conn = null;
      try {
         const query = `SELECT idContext, context FROM contexts WHERE idUser = ${idUser} ORDER BY idContext DESC`;
         conn = await blasterDB.getConnection();
         const cids = await conn.query(query);
         conn.end();
         if(cids.length > 0) {
            delete cids.meta;
            return cids;
         }

         return cids;
      } catch (error) {
         utils.logger('error', 'blasterModel', 'getCids', error);
         throw error;
      } finally {
         if( conn ) {
            conn.end();
         }
      }
   }
   
   getBlacklists = async (idUser) => {
      let conn = null;
      try {
         const query = `SELECT idBlacklist, blacklist FROM blacklists WHERE idUser = ${idUser}`;
         conn = await blasterDB.getConnection();
         const cids = await conn.query(query);
         conn.end();
         if(cids.length > 0) {
            delete cids.meta;
            return cids;
         }

         return cids;
      } catch (error) {
         utils.logger('error', 'blasterModel', 'getCids', error);
         throw error;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   getTowns = async (table) => {
      let conn = null;
      try {
         const query = `SELECT cdelmpio FROM ${table} GROUP BY cdelmpio ASC`;
         conn = await telefonia.getConnection();
         const towns = await conn.query(query);
         conn.end();

         if(towns.length > 0) {
            delete towns.meta;
            return towns;
         }

         return towns;
      } catch (error) {
         utils.logger('error', 'blasterModel', 'getCids', error);
         throw error;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }
}

export default new BlasterClass();