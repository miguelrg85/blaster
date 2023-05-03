import blasterDB      from '../config/blasterDB';
import utils   from '../utils/utils';

class CampaignModel {
   constructor() {}

   addCampaign = async (data) => {
      let conn = null;

      try {
         await utils.logger('info', 'campaignsModel', 'addCampaign', 'Agregando campaña');
         console.log(data);
         let query = await this.insertCampaignQuery(data);
         
         conn = await blasterDB.getConnection();
         let result = await conn.query(query);
         
         conn.end();

         if(result.insertId > 0 ) {
            await utils.logger('success', 'campaignsController', 'createCampaign', 'Campaña agregada correctamente');
         } else {
            await utils.logger('error', 'campaignsController', 'createCampaign', 'La campaña no fue agregada');
         }

         return result.insertId > 0 ? result.insertId : 0;

      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'addCampaign', error);
         throw error;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   getCampaigns = async (user, campaign, effective) => {
      let conn = null;

      try {
         const query = `SELECT 
         idCampaign, name, startDate, endDate, typeDB, typeContact, city,
         town, status, cps, sweeps, ringTime, callDuration, asteriskContext, count,
         anum, goal, effective, dateCreated, dateUpdated, updatedByUser, recycles,
         (SELECT COUNT(question${effective}) AS count FROM answers WHERE idCampaign = ${campaign} AND question${effective} IS NOT NULL) AS effectives,
         (SELECT count(*) FROM contacts WHERE idCampaign = ${campaign} AND dialed IS NULL) AS availableDB,
         (SELECT ROUND((((SELECT COUNT(*) FROM contacts WHERE idCampaign = ${campaign} AND disposition = 'ANSWERED') * 100) / count),2)) AS rate
     FROM
         campaigns
      WHERE idCampaign = ${campaign}`;
         conn =   await blasterDB.getConnection();
         const result = await conn.query(query);
         
         return result[0];
      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'getCampaign', error);
         throw error;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   updateCampaign = async (data) => {
      let conn = null;

      try {
         const query = `
            UPDATE campaigns SET 
            name = ?, city = ?, status = ?, tps = ?, sweeps = ?, ringTime = ?, callDuration = ?, anum = ?, startDate = ?,  endDate = ?, blacklistId = ?, updatedByUser = ?, typecContact = ?, dateUpdated = NOW()
            WHERE idCampaign = ${data.idCampaign}`;
         conn = await blasterDB.getConnection();
         const result = await conn.query(query, [data.name, data.city,data.status, data.tps, data.sweeps, data.ringTime, data.callDuration, data.anum, data.startDate, data.endDate, data.blacklistId, data.typeContact, data.userUpdate]);
         
         conn.end();
         return result;
      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'updateCampaign', error);
         throw error;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   getEfectiveByCampaign = async () => {
      let conn = null;
      
      try {
         const query = `
         SELECT idCampaign, effective 
         FROM campaigns 
         WHERE dateCreated > DATE_SUB(DATE(NOW()), INTERVAL 11 DAY) 
         ORDER BY idCampaign DESC`;
         
         conn = await blasterDB.getConnection();

         const result = await conn.query(query);
         
         conn.end();
         
         return result;

      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'getEfectiveByCampaign', error);
         throw error;
      } finally {
         if(conn)
            conn.end();   
      }
   }

   controlCampaign = async (idCampaign, status) => {
      let conn = null;

      try {

         const query = `
            UPDATE campaigns SET 
            status = ?
            WHERE idCampaign = ${idCampaign}`;
         conn = await blasterDB.getConnection();
         const result = await conn.query(query, [status, idCampaign]);
         
         conn.end();
         return result;
      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'updateCampaign', error);
         throw error;
      } finally {
         if ( conn ) {
             conn.end();
         }
      }
   }

   insertCampaignQuery = async data => {
      try {
         let query = '';
         
         if( data.towns && data.towns.length > 0 && data.blacklistId != '' ) {
            query = `INSERT INTO campaigns (name, idUser, blacklistId, startDate, endDate, typeDB, typeContact, city, town, status, cps, sweeps, ringTime, callDuration, asteriskContext, anum, count, effective, goal, dateCreated) VALUES
            ('${data.name}', ${data.idUser}, ${data.blacklistId}, '${data.startDate}', '${data.endDate}', '${data.typeDB}', '${data.typeContact}', '${data.city}', '${data.towns}',
            '${data.status}', ${data.cps}, ${data.sweeps}, ${data.ringTime}, ${data.callDuration}, '${data.asteriskContext}', '${data.anum}', '${data.count}', '${data.effective}', '${data.goal}', NOW())`;

         } else if( data.blacklistId != '' ) {
            console.log('Insertando con blacklistID')
            query = `INSERT INTO campaigns (name, idUser, blacklistId, startDate, endDate, typeDB, typeContact, city, status, cps, sweeps, ringTime, callDuration, asteriskContext, anum, count, effective, goal, dateCreated) VALUES
            ('${data.name}', ${data.idUser}, ${data.blacklistId}, '${data.startDate}', '${data.endDate}', '${data.typeDB}', '${data.typeContact}', '${data.city}',
            '${data.status}', ${data.cps}, ${data.sweeps}, ${data.ringTime}, ${data.callDuration}, '${data.asteriskContext}', '${data.anum}', '${data.count}', '${data.effective}', '${data.goal}', NOW())`;

         } else if ( data.towns && data.towns.length > 0 && data.blacklistId == '' ) {
            query = `INSERT INTO campaigns (name, idUser, startDate, endDate, typeDB, typeContact, city, town, status, cps, sweeps, ringTime, callDuration, asteriskContext, anum, count, effective, goal, dateCreated) VALUES
            ('${data.name}', ${data.idUser}, '${data.startDate}', '${data.endDate}', '${data.typeDB}', '${data.typeContact}', '${data.city}', '${data.towns}',
            '${data.status}', ${data.cps}, ${data.sweeps}, ${data.ringTime}, ${data.callDuration}, '${data.asteriskContext}', '${data.anum}', '${data.count}', '${data.effective}', '${data.goal}', NOW())`;

         } else if ( data.towns && data.towns.length > 0 && data.blacklistId == '' ) {
            query = `INSERT INTO campaigns (name, idUser, startDate, endDate, typeDB, typeContact, city, status, cps, sweeps, ringTime, callDuration, asteriskContext, anum, count, effective, goal, dateCreated) VALUES
            ('${data.name}', ${data.idUser}, '${data.startDate}', '${data.endDate}', '${data.typeDB}', '${data.typeContact}', '${data.city}',
            '${data.status}', ${data.cps}, ${data.sweeps}, ${data.ringTime}, ${data.callDuration}, '${data.asteriskContext}', '${data.anum}', '${data.count}', '${data.effective}', '${data.goal}', NOW())`;
         }
         return query;
      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'insertCampaignQuery', error);
         throw error;
      }
   }
}

export default new CampaignModel();
