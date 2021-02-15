import blasterDB      from '../config/blasterDB';
import utils   from '../utils/utils';

class CampaignModel {
   constructor() {}

   addCampaign = async (data) => {
      try {
         await utils.logger('info', 'campaignsController', 'createCampaign', 'Agregando campaña');
         console.log(data);
         const query = `INSERT INTO campaigns (name, idUser, blacklistId, startDate, endDate, typeDB, typeContact, city, status, cps, sweeps, ringTime, callDuration, asteriskContext, anum, count, effective, goal, dateCreated) VALUES
         ('${data.name}', ${data.idUser}, ${data.blacklistId}, '${data.startDate}', '${data.endDate}', '${data.typeDB}', '${data.typeContact}', '${data.city}',
         '${data.status}', ${data.cps}, ${data.sweeps}, ${data.ringTime}, ${data.callDuration}, '${data.asteriskContext}', '${data.anum}', '${data.count}', '${data.effective}', '${data.goal}', NOW())`;
         
         let conn = await blasterDB.getConnection();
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
      }
   }

   getCampaigns = async (user, startDate, endDate) => {
      try {
         const query = `SELECT * FROM campaigns WHERE idUser = ${user} AND dateCreated BETWEEN '${startDate}' AND '${endDate}'`;
         const conn =   await blasterDB.getConnection();
         const result = await conn.query(query);

         conn.end();
         return result;
      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'addCampaign', error);
         throw error;
      }
   }

   updateCampaign = async (data) => {
      try {
         const query = `
            UPDATE campaigns SET 
            name = ?, city = ?, status = ?, tps = ?, sweeps = ?, ringTime = ?, callDuration = ?, anum = ?, startDate = ?,  endDate = ?, blacklistId = ?, updatedByUser = ?, typecContact = ?, dateUpdated = NOW()
            WHERE idCampaign = ${data.idCampaign}`;
         const conn = await blasterDB.getConnection();
         const result = await conn.query(query, [data.name, data.city,data.status, data.tps, data.sweeps, data.ringTime, data.callDuration, data.anum, data.startDate, data.endDate, data.blacklistId, data.typeContact, data.userUpdate]);
         
         conn.end();
         return result;
      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'updateCampaign', error);
         throw error;
      }
   }
}

export default new CampaignModel();