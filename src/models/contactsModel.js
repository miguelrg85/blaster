import blasterDB     from '../config/blasterDB';
import telefoniaDB   from '../config/telefoniaDB';
import utils         from '../utils/utils';

class ContactsModel {
   generateDatabase = async (campaign, data) => {
      let conn = null;

      try {
         await utils.logger('info', 'contactsModel', 'generateDatabase', 'Agegando contactos a la campaña');
         let result;
         
         if(data.city !== 'nacional' && data.city !== 'circunscripcion') {
            conn = await telefoniaDB.getConnection();
            do {
               let query = await this.generateQuery(campaign, data);
               await conn.query('START TRANSACTION');
               result = await conn.query(query);
               console.log(query)
               if(result.affectedRows == data.count) {
                  await utils.logger('success', 'contactsModel', 'generateDatabase', `Contactos agregados correctamente`);
                  await conn.query('COMMIT');
                  conn.end();
   
                  return result.affectedRows;
               } else {
                  await utils.logger('error', 'contactsModel', 'generateDatabase', `Error: diferencia de registros \nINSERTADOS: ${result.affectedRows}\nREQUERIDOS: ${data.count}`);
                  await conn.query('ROLLBACK');
               }
            } while (result.affectedRows != data.count);
         } else if (data.city == 'nacional') {
            const nationalDatabase = await this.generateNationalDatabase(campaign, data);
            return nationalDatabase;
         } else {
            const circunscripcionDatabase = await this.circunscripcionDatabse(campaign, data);
            return circunscripcionDatabase;
         }

      } catch (error) {
         await utils.logger('error', 'contactsModel', 'generateDatabase', error)
         throw error;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   generateNationalDatabase = async (campaign, data) => {
      let conn = null;

      try {
         let result;
         conn = await telefoniaDB.getConnection();
         const tables = await this.getStatesTables();
         for await (const table of tables) {
            data.city = table;
            do {
               utils.logger('info', 'contactsModel', 'generateDatabase (Nacional)', `Insertando contactos de la tabla ${data.city}`);
               let query = await this.generateQueryNational(campaign, data);
               await conn.query('START TRANSACTION');
               result = await conn.query(query);
   
               if(result.affectedRows == data.count) {
                  await utils.logger('success', 'contactsModel', 'generateDatabase', `Contactos agregados correctamente`);
                  await conn.query('COMMIT');
               } else {
                  await utils.logger('error', 'contactsModel', 'generateDatabase', `Error: diferencia de registros \nINSERTADOS: ${result.affectedRows}\nREQUERIDOS: ${data.count}`);
                  await conn.query('ROLLBACK');
               }
               
            } while (result.affectedRows != data.count);
         }

         await utils.logger('info', 'contactsModel', 'generateNationalDatabase', `Inicia copiado de la tabla nacional a la tabla de contactos`);
         const copyContacts = await this.copyNationalToContacts(campaign, data.count);
         conn.end()

         if( copyContacts )
            return true;
         else
            return false;
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'generateNationalDatabase', error)
         throw `Error al generar los contactos para la base de datos nacional`;
      } finally {
         if ( conn ) {
            conn.end()
         }
      }
   }

   circunscripcionDatabse = async (campaign, data) => {
      let conn = null;
      
      try {
         let result;
         conn = await telefoniaDB.getConnection();
         const tables = await this.getCircunscripcionTables(data.towns);
         console.log('tables');
         console.log(tables);
         for await (const table of tables) {
            data.city = table;
            do {
               utils.logger('info', 'contactsModel', 'generateDatabase (Nacional)', `Insertando contactos de la tabla ${data.city}`);
               let query = await this.generateQueryNational(campaign, data);
               await conn.query('START TRANSACTION');
               result = await conn.query(query);
               if(result.affectedRows == data.count) {
                  await utils.logger('success', 'contactsModel', 'generateDatabase', `Contactos agregados correctamente`);
                  await conn.query('COMMIT');
               } else {
                  await utils.logger('error', 'contactsModel', 'generateDatabase', `Error: diferencia de registros \nINSERTADOS: ${result.affectedRows}\nREQUERIDOS: ${data.count}`);
                  await conn.query('ROLLBACK');
               }
               
            } while (result.affectedRows != data.count);
         }

         await utils.logger('info', 'contactsModel', 'generateNationalDatabase', `Inicia copiado de la tabla nacional a la tabla de contactos`);
         const copyContacts = await this.copyNationalToContacts(campaign, data.count);
         conn.end()

         if( copyContacts )
            return true;
         else
            return false;
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'circunscripcionDatabase', error)
         throw `Error al generar los contactos para la base de datos por circunscripcion`;
      } finally {
         if ( conn ) {
            conn.end()
         }
      }
   }

   populateAnswers = async (idCampaign) => {
      let conn = null;

      try {
         await utils.logger('info', 'contactsModel', 'populateAnswers', 'Llenando la tabla answers con los uuid de la tabla contacts');
         
         const query = `INSERT INTO answers (idCampaign, uuid) SELECT idCampaign, uuid FROM contacts WHERE idCampaign = ${idCampaign} AND dialed IS NULL`;
         conn     = await blasterDB.getConnection();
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
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   generateQuery = async (campaign, data, addContacts) => {
      try {
         let { idUser, towns, city, typeContact, count } = data;

         console.log(`Generando query para la tabla ${city}`);

         if( addContacts ) {

            if(towns && towns.length > 0 ) {
		towns = towns.split(',');
		utils.logger('info', 'contactsModel', 'generateQuery', `TOWNS: ${towns}`)

               towns = towns.map( item => '"' + item + '"' );
               return `
               SELECT
                  ${campaign} AS idCampaign,
                  ${idUser} AS idUser,
                  UUID() as uuid, 
                  'waiting' AS status, 
                  ctelefono,
                  5 AS digitExit,   
                  cdelmpio AS town,
                  CASE WHEN centidad IS NULL THEN " " ELSE centidad END AS city,
                  ctipo_direccion AS type
               FROM telefonica_bb.${city} AS t
               -- JOIN (SELECT ROUND(RAND() * (SELECT MAX(nid_registro) FROM telefonica_bb.${city})) AS id) AS x
               WHERE 1=1
                  -- AND t.nid_registro >= x.id
                  AND ctipo_direccion = ${typeContact}
                  AND cdelmpio IN (${towns})
                  AND ctelefono NOT IN (SELECT number FROM blaster.contacts WHERE idCampaign = ${campaign})
               ORDER BY RAND()
               LIMIT ${count}`;
            } else {
               return `
               SELECT
                  ${campaign} AS idCampaign,
                  ${idUser} AS idUser,
                  UUID() AS uuid, 
                  'waiting' AS status, 
                  ctelefono,
                  5 AS digitExit,   
                  cdelmpio AS town,
                  CASE WHEN centidad IS NULL THEN " " ELSE centidad END AS city,
                  ctipo_direccion AS type
               FROM telefonica_bb.${city} AS t
               -- JOIN (SELECT ROUND(RAND() * (SELECT MAX(nid_registro) FROM telefonica_bb.${city})) AS id) AS x
               WHERE 1=1
                  -- AND t.nid_registro >= x.id
                  AND ctipo_direccion = ${typeContact}
                  AND ctelefono NOT IN (SELECT number FROM blaster.contacts WHERE idCampaign = ${campaign})
               ORDER BY RAND()
               LIMIT ${count}`;
            }
         }


         if(towns && towns.length > 0 ) {
            towns = towns.map( item => '"' + item + '"' );
            return `INSERT INTO blaster.contacts (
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
               UUID() as uuid, 
               'waiting' AS status, 
               ctelefono,
               5 AS digitExit,   
               cdelmpio AS town,
               CASE WHEN centidad IS NULL THEN " " ELSE centidad END AS city,
               ctipo_direccion AS type
            FROM telefonica_bb.${city} AS t
            JOIN (SELECT ROUND(RAND() * (SELECT MAX(nid_registro) FROM ${city})) AS id) AS x
            WHERE 1=1
               -- AND t.nid_registro >= x.id
               AND ctipo_direccion = ${typeContact}
               AND cdelmpio IN (${towns})
            ORDER BY RAND()
            LIMIT ${count}`;
         } else {
            return `INSERT INTO blaster.contacts (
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
               UUID() AS uuid, 
               'waiting' AS status, 
               ctelefono,
               5 AS digitExit,   
               cdelmpio AS town,
               CASE WHEN centidad IS NULL THEN " " ELSE centidad END AS city,
               ctipo_direccion AS type
            FROM telefonica_bb.${city} AS t
            JOIN (SELECT ROUND(RAND() * (SELECT MAX(nid_registro) FROM ${city})) AS id) AS x
            WHERE 1=1
               -- AND t.nid_registro >= x.id
               AND ctipo_direccion = ${typeContact}
            ORDER BY RAND()
            LIMIT ${count}`;
         }
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'generateQuery', error)
         throw error;
      }
   }

   generateQueryNational = async (campaign, data, addContacts) => {
      try {
         let { idUser, city, typeContact, count } = data;

         if( addContacts ) {
            return `
            SELECT
               ${campaign} AS idCampaign,
               ${idUser} AS idUser,
               UUID() AS uuid, 
               'waiting' AS status, 
               ctelefono,
               5 AS digitExit,   
               cdelmpio AS town,
               CASE WHEN centidad IS NULL THEN " " ELSE centidad END AS city,
               ctipo_direccion AS type
            FROM telefonica_bb.${city} AS t
            JOIN (SELECT ROUND(RAND() * (SELECT MAX(nid_registro) FROM telefonica_bb.${city})) AS id) AS x
            WHERE 1=1
               AND t.nid_registro >= x.id
               AND ctipo_direccion = ${typeContact}
               AND ctelefono NOT IN (SELECT number FROM blaster.contacts WHERE idCampaign = ${campaign})
            ORDER BY RAND()
            LIMIT ${count}`;  
         } else {
            return `INSERT INTO blaster.nacional (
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
               UUID() AS uuid, 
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
      let conn = null;

      try {
         await utils.logger('info', 'contactsModel', 'updateCallStatus', 'Seteando resultados de la llamada');
         console.log(question, ' ', answer, ' ', uuid, ' ',number);
         const query = `UPDATE answers SET question${question} = '${answer}' WHERE uuid = '${uuid}' `;
         conn = await blasterDB.getConnection();
         const result = await conn.query(query);
         conn.end();
         
         if(result.affectedRows > 0) {
            await utils.logger('success', 'contactsModel', 'updateCallStatus', `Contactos actualizado correctamente`);
            return true;
         } else {
            await utils.logger('error', 'contactsModel', 'updateCallStatus', `Error: no se pudo actualizar el registro ${uuid} ::: ${number} ::: ${question}`);
            return false;
         }
         
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'updateCallStatus', error)
         throw `Error al actualizar el registro ${uuid} ::: ${number} ::: ${question} ${error}`;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   getNewContacts = async (campaign, data) => {
      let conn = null; 

      try {
         await utils.logger('info', 'contactsModel', 'getNewContacts', `Agregar nuevos registros para la campaña ${campaign}`);
         let result;
         let counter = 1;
         conn = await telefoniaDB.getConnection();
         
         // Si es nacional entra en el siguiente bloque y hace una insercicón por cada estado
         if( data.city == 'nacional' ) {
            const tables = await this.getStatesTables();
            for await (const table of tables) {
               data.city = table;
               do {
                  await utils.logger('info', 'contactsModel', 'getNewContacts --> Nacional', `Genrando nuevos contactos para ${data.city}`)
                  let query = await this.generateQuery(campaign, data, true);
                  await utils.logger('info', 'contactsModel', 'getNewContacts', `Buscando nuevos registros`);
                  await conn.query('START TRANSACTION');
                  result = await conn.query(query);
                  delete result.meta;
                  
                  if(result.length == data.count) {
                     await utils.logger('success', 'contactsModel', 'getNewContacts', `Registros obtenidos correctamente`);
                     await conn.query('COMMIT');
                     conn.end();
      
                     return result;
                  } else {
                     await utils.logger('warning', 'contactsModel', 'getNewContacts', `Intento No. ${counter} \nError: diferencia de registros \nOBTENIDOS: ${result.length}\nREQUERIDOS: ${data.count}`);
                     await conn.query('ROLLBACK');
                  }
                  if( counter == 10 )
                     return false;
                  counter++;
               } while (result.affectedRows != data.count);
            }
         } else if( data.city == 'circunscripcion' ) {
            const tables = await this.getCircunscripcionTables(data.towns);
            
            for await (const table of tables) {
               data.city = table;
               do {
                  await utils.logger('info', 'contactsModel', 'getNewContacts --> Nacional', `Genrando nuevos contactos para ${data.city}`)
                  let query = await this.generateQuery(campaign, data, true);
                  await utils.logger('info', 'contactsModel', 'getNewContacts', `Buscando nuevos registros`);
                  await conn.query('START TRANSACTION');
                  result = await conn.query(query);
                  delete result.meta;
                  
                  if(result.length == data.count) {
                     await utils.logger('success', 'contactsModel', 'getNewContacts', `Registros obtenidos correctamente`);
                     await conn.query('COMMIT');
                     conn.end();
      
                     return result;
                  } else {
                     await utils.logger('warning', 'contactsModel', 'getNewContacts', `Intento No. ${counter} \nError: diferencia de registros \nOBTENIDOS: ${result.length}\nREQUERIDOS: ${data.count}`);
                     await conn.query('ROLLBACK');
                  }
                  if( counter == 10 )
                     return false;
                  counter++;
               } while (result.affectedRows != data.count);
            }
         } else {
            // Si el blaster es solo por un estado entonces solo hace un recorrido
            do {
               let query = await this.generateQuery(campaign, data, true);
	       console.log(query);
               await utils.logger('info', 'contactsModel', 'getNewContacts', `Buscando nuevos registros`);
               await conn.query('START TRANSACTION');
               result = await conn.query(query);
               delete result.meta;
               
               if(result.length == data.count) {
                  await utils.logger('success', 'contactsModel', 'getNewContacts', `Registros obtenidos correctamente`);
                  await conn.query('COMMIT');
                  conn.end();
   
                  return result;
               } else {
                  await utils.logger('warning', 'contactsModel', 'getNewContacts', `Intento No. ${counter} \nError: diferencia de registros \nOBTENIDOS: ${result.length}\nREQUERIDOS: ${data.count}`);
                  await conn.query('ROLLBACK');
               }
               if( counter == 10 )
                  return false;
               counter++;
            } while (result.affectedRows != data.count);
         }
         
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'getNewContacts', error)
         throw error;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   appendContacts = async (idCampaign, contacts) => {
      let conn = null;

      try {
         await utils.logger('info', 'contactsModel', 'appendContacts', `Insertar nuevos registros para la campaña ${idCampaign}`);
         
         conn = await blasterDB.getConnection();

         for(let i in contacts) {
   
            let query = `INSERT INTO blaster.contacts ( idCampaign, idUser, uuid, status, number, digitExit, town, city, type)
            VALUES (${contacts[i].idCampaign}, ${contacts[i].idUser}, '${contacts[i].uuid}', '${contacts[i].status}', '${contacts[i].ctelefono}', '${contacts[i].digitExit}', '${contacts[i].town}',  '${contacts[i].city}',  '${contacts[i].type}')`;
            
            let result = await conn.query(query);
            
            if(result.affectedRows == 1)
               await utils.logger('info', 'contactsModel', 'appendContacts', `Registro No. ${i} insertado correctamente en la campaña ${idCampaign}`);
            else
               await utils.logger('error', 'contactsModel', 'appendContacts', `Registro No. ${i} no se insertó en la campaña ${idCampaign}`);
         }
         conn.end();
         return true;
         
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'appendContacts', error)
         throw `Error al actualizar el registro ${uuid} ::: ${number} ::: ${question} ${error}`;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   appendAnswers = async (idCampaign) => {
      let conn = null;

      try {
         await utils.logger('info', 'contactsModel', 'appendAnswers', `Obteniendo nuevas respuestas para la campaña ${idCampaign}`);
         
         const query = `INSERT INTO answers (idCampaign, uuid) SELECT idCampaign, uuid FROM contacts WHERE idCampaign = ${idCampaign} AND dialed IS NULL`;

         conn = await blasterDB.getConnection();
         const result = await conn.query(query);
         conn.end();
         
         if(result.insertId > 0) {
            return true;
         } else {
            await utils.logger('error', 'contactsModel', 'appendAnswers', `Error: No se pudo insertar las respuestas desde la tabla de contacts`);
            return false;
         }
         
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'appendAnswers', error)
         throw `Error al actualizar el registro ${uuid} ::: ${number} ::: ${question} ${error}`;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   getStatesTables = async () => {
      try {
         return new Array(
            'tbl_aguascalientes',
            'tbl_california',
            'tbl_california_sur',
            'tbl_campeche',
            'tbl_chiapas',
            'tbl_chihuahua',
            'tbl_ciudad_de_mexico',
            'tbl_coahuila',
            'tbl_colima',
            'tbl_durango',
            'tbl_edo_mex',
            'tbl_guanajuato',
            'tbl_guerrero',
            'tbl_hidalgo',
            'tbl_jalisco',
            'tbl_michoacan',
            'tbl_morelos',
            'tbl_nayarit',
            'tbl_nuevo_leon',
            'tbl_oaxaca',
            'tbl_puebla',
            'tbl_queretaro',
            'tbl_quintana_roo',
            'tbl_san_luis_potosi',
            'tbl_sinaloa',
            'tbl_sonora',
            'tbl_tabasco',
            'tbl_tamaulipas',
            'tbl_tlaxcala',
            'tbl_veracruz',
            'tbl_yucatan',
            'tbl_zacatecas',
            'tbl_comodin',
         )
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'getStatesTables', error)
         throw `Error al retornar las tablas de cada estado`;
      }
   }

   getCircunscripcionTables = async circunscripcion => {
      try {
         switch (circunscripcion) {
            case 'Circunscripcion1':
               return new Array("tbl_california", "tbl_california_sur", "tbl_chihuahua", "tbl_durango", "tbl_jalisco", "tbl_nayarit", "tbl_sinaloa", "tbl_sonora");
               break;
            case 'Circunscripcion2':
               return new Array("tbl_aguascalientes", "tbl_san_luis_potosi", "tbl_coahuila", "tbl_guanajuato", "tbl_nuevo_leon", "tbl_queretaro", "tbl_zacatecas", "tbl_tamaulipas");
               break;
            case 'Circunscripcion3':
               return new Array("tbl_campeche", "tbl_chiapas", "tbl_yucatan", "tbl_veracruz", "tbl_tabasco", "tbl_quintana_roo", "tbl_oaxaca");
               break;
            case 'Circunscripcion4':
               return new Array("tbl_ciudad_de_mexico", "tbl_guerrero", "tbl_morelos", "tbl_puebla", "tbl_tlaxcala");
               break;
            case 'Circunscripcion5':
               return new Array("tbl_colima", "tbl_edo_mex", "tbl_michoacan", "tbl_hidalgo");
               break;
         }
      } catch (error) {
         
      }
   }

   copyNationalToContacts = async (campaign, count) => {
      let conn = null;

      try {
         const query = `
            INSERT INTO contacts (idCampaign, idUser, uuid, status, number, startTime, endTime, digitExit, billsec, duration, disposition, uniqueid, filename, comodin, town, city, type, dialed) 
            SELECT idCampaign, idUser, uuid, status, number, startTime, endTime, digitExit, billsec, duration, disposition, uniqueid, filename, comodin, town, city, type, dialed 
            FROM nacional 
            WHERE idCampaign = ${campaign}
            ORDER BY RAND()`;

         conn =   await blasterDB.getConnection();
         const result = await conn.query(query);

         if( result.affectedRows == (count * 2) ) 
            await utils.logger('success', 'contactsModel', 'copyNationalToContacts', `Se copiaron ${result.affectedRows} registros de la tabla nacional hacia la tabla de contactos`);
         else
            await utils.logger('warning', 'contactsModel', 'copyNationalToContacts', `Se copiaron ${result.affectedRows} registros de un total de ${count * 32} de la tabla nacional hacia la tabla de contactos`);
         
         conn.end();

         return result.affectedRows;
      } catch (error) {
         await utils.logger('error', 'contactsModel', 'copyNationalToContacts', error)
         throw `Error al insertar los registros en la base de contactos`;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   queryContactsInPNN = async numbers => {
      let conn = null;
      try {
         let results = [];
         
         conn = await blasterDB.getConnection();

         for(let number of numbers) {
            let nir   = 0;
            let serie = 0;
            let rest  = 0;
   
            if( number.startsWith(55) || number.startsWith(56) || number.startsWith(33) || number.startsWith(81) ) {
               console.log('Mexico')
               nir   = number.substring(0,2);
               serie = number.substring(2,6);
               rest = number.substring(6);
            } else {
               nir   = number.substring(0,3);
               serie = number.substring(3,6);
               rest = number.substring(6);
            }
   
            const query = `
            SELECT ${number} numero, estado, municipio, poblacion, region, tipo_red tipo, razon_social rfc
            FROM pnn
            WHERE nir = ${nir} AND serie = ${serie} AND ${rest} BETWEEN numeracion_inicial AND numeracion_final`;
   
            const result = await conn.query(query);

            if( result.length > 0 )
               results.push(result[0]);
         }

         return results;
      } catch (error) {
         throw error;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   recycleDB = async (idCampaign) => {
      let conn = null;
      try {
         const query = `
            UPDATE contacts SET dialed = NULL WHERE idCampaign = ${idCampaign} AND uuid IN (
            SELECT uuid FROM answers WHERE idCampaign = ${idCampaign} AND question1 IS NULL )
         `
         conn = await blasterDB.getConnection();
         let result = await conn.query(query);
         
         return result
            
      } catch (error) {
         throw error;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   updateRecycleCounter = async ( idCampaign ) => {
      let conn = null;
      try {
         conn = await blasterDB.getConnection()
         const result = await conn.query(`UPDATE campaigns SET recycles = recycles + 1 WHERE idCampaign = ${idCampaign} LIMIT 1`)
         
         return result;
      } catch (error) {
         throw error;
      } finally {
         if( conn ) conn.end()
      }
   }

   updateSipStatus = async ( data ) => {
      let conn = null;
      console.log(data)
      const { billsec, description, disposition, duration, filename, sipCause, uuid } = data
      try {
         const query = `
         UPDATE contacts SET 
            sipCause = '${sipCause}', 
            filename = '${filename}', 
            description = '${description}',
            billsec = ${billsec !== '' ? billsec : 0 },
            duration = ${duration !== '' ? billsec : 0 },
            disposition = '${disposition}'
         WHERE uuid = '${uuid}'
         LIMIT 1`
         conn = await blasterDB.getConnection()
         const result = await conn.query(query)
         
         return result;
      } catch (error) {
         throw error
      } finally {
         if( conn ) conn.end()
      }
   }
}

export default new ContactsModel();
