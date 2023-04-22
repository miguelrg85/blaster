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

   getReport = async (idCampaign, effective) => {
      let conn = null;

      try {
         let fields = '';

         for(let i = 1; i <= effective; i++)
            fields += `A.question${i} 'Pregunta ${i}', `;

         const query = `
            SELECT C.name AS Encuesta, 
            A.idAnswer AS Respuesta,
            ${fields}
            CO.town AS Municipio, CO.city AS Estado
            FROM answers A
               JOIN campaigns C 
               ON A.idCampaign = C.idCampaign
            JOIN contacts CO 
               ON A.uuid = CO.uuid
            WHERE A.question${effective} IS NOT NULL 
               AND C.idCampaign = ${idCampaign}
               ORDER BY A.idAnswer ASC`
         
         conn = await blasterDB.getConnection();
         const report = await conn.query(query);
         
         if( report.length > 0 )
            delete report.meta;
            
         return report;
      } catch (error) {
         utils.logger('error', 'blasterModel', 'getReport', error);
         throw error;
      } finally {
         if( conn )
            conn.end();
      }
   }
}

export default new BlasterClass();