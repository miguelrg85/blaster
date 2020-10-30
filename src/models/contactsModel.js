import blasterDB     from '../config/blasterDB';
import telefoniaDB   from '../config/telefoniaDB';
import utils         from '../utils/utils';

class ContactsModel {
   generateDatabase = async (campaign, data) => {
      try {
         await utils.logger('info', 'contactsModel', 'generateDatabase', 'Agegando contactos a la campaña');
         let result;
         const conn = await telefoniaDB.getConnection();
         
         do {

            let query = await this.generateQuery(campaign, data);
            await conn.query('START TRANSACTION');
            result = await conn.query(query);

            if(result.affectedRows == data.count) {
               await utils.logger('success', 'contactsModel', 'generateDatabase', `Contactos agregados correctamente`);
               await conn.query('COMMIT');
               conn.end();

               return true;
            } else {
               await utils.logger('error', 'contactsModel', 'generateDatabase', `Error: diferencia de registros \nINSERTADOS: ${result.affectedRows}\nREQUERIDOS: ${data.count}`);
               await conn.query('ROLLBACK');
            }

         } while (result.affectedRows != data.count);
         
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'generateDatabase', error)
         throw `Error al generar la base ${error}`;
      }
   }

   populateAnswers = async (idCampaign) => {
      try {
         await utils.logger('info', 'contactsModel', 'populateAnswers', 'Llenando la talba answers con los uuid de la tabla contacts');
         
         const query = `INSERT INTO answers (idCampaign, uuid) SELECT idCampaign, uuid FROM contacts WHERE idCampaign = ${idCampaign} `;
         const conn     = await blasterDB.getConnection();
         const result   = await conn.query(query);
         conn.end();
         
         if(result.insertId > 0) {
            await utils.logger('success', 'contactsModel', 'answers', `Respuestas insertadas correctamente`);
            return true;
         } else {
            await utils.logger('error', 'contactsModel', 'answers', `Error: No se pudo insertar las respuestas desde la tabla de contacts`);
            return false;
         }
         
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'answers', error)
         throw `Error al actualizar el registro ${uuid} ::: ${number} ::: ${question} ${error}`;
      }
   }

   generateQuery = async (campaign, data) => {
      try {
         let { idUser, towns, city, typeContact, count } = data;
         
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
               ${campaign} AS idCampaign,
               ${idUser} AS idUser,
               uuidV4(4) as uuid, 
               'waiting' AS status, 
               ctelefono,
               5 AS digitExit,   
               cdelmpio AS town,
               CASE WHEN centidad IS NULL THEN " " ELSE centidad END AS city,
               ctipo_direccion AS type
            FROM telefonica_bb.${city} AS t
            JOIN (SELECT ROUND(RAND() * (SELECT MAX(nid_registro) FROM ${city})) AS id) AS x
            WHERE 1=1
               AND t.nid_registro >= x.id
               AND ctipo_direccion = ${typeContact}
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
               ${campaign} AS idCampaign,
               ${idUser} AS idUser,
               uuidV4(4) AS uuid, 
               'waiting' AS status, 
               ctelefono,
               5 AS digitExit,   
               cdelmpio AS town,
               CASE WHEN centidad IS NULL THEN " " ELSE centidad END AS city,
               ctipo_direccion AS type
            FROM telefonica_bb.${city} AS t
            JOIN (SELECT ROUND(RAND() * (SELECT MAX(nid_registro) FROM ${city})) AS id) AS x
            WHERE 1=1
               AND t.nid_registro >= x.id
               AND ctipo_direccion = ${typeContact}
            ORDER BY RAND()
            LIMIT ${count}`;
         }
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'generateQuery', error)
         throw error;
      }
   }

   updateCallStatus = async (question, answer, uuid, number) => {
      try {
         await utils.logger('info', 'contactsModel', 'answers', 'Seteando resultados de la llamada');
         console.log(question, ' ', answer, ' ', uuid, ' '.number);
         const query = `UPDATE answers SET question${question} = '${answer}' WHERE uuid = '${uuid}' `;
         const conn = await blasterDB.getConnection();
         const result = await conn.query(query);
         conn.end();
         
         if(result.affectedRows > 0) {
            await utils.logger('success', 'contactsModel', 'answers', `Contactos actualizado correctamente`);
            return true;
         } else {
            await utils.logger('error', 'contactsModel', 'answers', `Error: no se pudo actualizar el registro ${uuid} ::: ${number} ::: ${question}`);
            return false;
         }
         
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'answers', error)
         throw `Error al actualizar el registro ${uuid} ::: ${number} ::: ${question} ${error}`;
      }
   }

}

export default new ContactsModel();
