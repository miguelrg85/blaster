import blasterDB     from '../config/blasterDB';
import telefoniaDB   from '../config/telefoniaDB';
import utils         from '../utils/utils';

class ContactsModel {
   generateDatabase = async (data) => {
      try {
         
         const conn =      await telefoniaDB.getConnection();
         let query =       await this.generateQuery(data);
         const truncate =  await this.truncateTable('contacts');
         const result =    await conn.query(query);

         if(result.length == data.count)
            await 
         conn.end();
         
         return result;
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'generateDatabase', error)
         throw `Error al generar la base ${error}`;
      }
   }

   generateQuery = async (data) => {
      try {
         let { idCampaign, idUser, towns, city, type, count, digitExit } = data;
         if(towns && towns.length > 0 ) {
            towns = towns.map( item => '"' + item + '"' );
            return `INSERT INTO Blaster.contacts (
               idCampaign, 
               idUser, 
               uuid,
               status,
               number,
               digitExit,
               town, 
               city, 
               type)
            SELECT
               ${idCampaign} AS idCampaign,
               ${idUser} AS idUser,
               uuidV4(4) as uuid, 
               'waiting' AS status, 
               ctelefono,
               ${digitExit} AS digitExit,   
               cdelmpio AS town,
               CASE WHEN centidad IS NULL THEN " " ELSE centidad END AS city,
               ctipo_direccion AS type
            FROM telefonica_bb.${city} AS t
            JOIN (SELECT ROUND(RAND() * (SELECT MAX(nid_registro) FROM ${city})) AS id) AS x
            WHERE 1=1
               AND t.nid_registro >= x.id
               AND ctipo_direccion = ${type}
               AND cdelmpio IN (${towns})
            ORDER BY RAND()
            LIMIT ${count}`;
         } else {
            return `INSERT INTO Blaster.contacts (
               idCampaign, 
               idUser, 
               uuid,
               status,
               number,
               digitExit,
               town, 
               city, 
               type)
            SELECT
               ${idCampaign} AS idCampaign,
               ${idUser} AS idUser,
               uuidV4(4) AS uuid, 
               'waiting' AS status, 
               ctelefono,
               ${digitExit} AS digitExit,   
               cdelmpio AS town,
               CASE WHEN centidad IS NULL THEN " " ELSE centidad END AS city,
               ctipo_direccion AS type
            FROM telefonica_bb.${city} AS t
            JOIN (SELECT ROUND(RAND() * (SELECT MAX(nid_registro) FROM ${city})) AS id) AS x
            WHERE 1=1
               AND t.nid_registro >= x.id
               AND ctipo_direccion = ${type}
            ORDER BY RAND()
            LIMIT ${count}`;
         }
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'generateQuery', error)
         throw error;
      }
   }

   truncateTable = async (table) => {
      try {
         let query = `TRUNCATE TABLE ${table}`
         console.log(query);
         const conn =   await blasterDB.getConnection();
         const result = await conn.query(query);

         console.log(result);
         conn.end();

         return true;
      } catch (error) {
         utils.logger('error', 'contactsModel', 'truncateTable', error);
         throw error;
      }
   } 
}

export default new ContactsModel();