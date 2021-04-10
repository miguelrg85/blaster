import db      from '../config/telefoniaDB.js';
import utils   from '../utils/utils.js';

class DatacardModel {
   constructor() {

   }

   getTowns = async (state) => {
      let conn = null;

      try {
         const query = `
            SELECT cdelmpio AS town FROM ${state} GROUP BY cdelmpio
         `;
         
         conn = await db.getConnection();
         const result = await conn.query(query);
         conn.end();

         return result;
      } catch (error) {
         utils.logger('error', 'datacardModels', 'getTowns', error);
         throw `No se pueden obtener los municipios`;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   };

   getDatacard = async (filters) => {
      let conn = null;

      try {
         const query = await this.createQuery(filters);
         
         conn = await db.getConnection();
         const result = await conn.query(query);
         conn.end();
         return result;
      } catch (error) {
         utils.logger('error', 'datacardModels', 'getDatacard', error);
         throw `Error al obtener la datacard ${state}`;
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }

   createQuery = async (filters) => {
      try {
         let type = ''; 
         
         if( filters.type === '1' )
            type = 'Hogares';
         else if(filters.type === '2')
            type = 'Celulares';
         else
            type = 'Empresas';

         let query = ``;
   
         if(filters.type == 0) {
            query = `
            SELECT '${filters.state}' AS estado, ${filters.grouping} AS municipio, COUNT(ctelefono) AS cantidad, 'HOGARES' AS tipo FROM ${filters.table} WHERE ctipo_direccion = 1 GROUP BY ${filters.grouping}
            UNION ALL
            SELECT '${filters.state}' AS estado, ${filters.grouping} AS municipio, COUNT(ctelefono) AS cantidad, 'EMPRESAS' AS tipo FROM ${filters.table} WHERE ctipo_direccion = 3 GROUP BY ${filters.grouping}
            UNION ALL
            SELECT '${filters.state}' AS estado, ${filters.grouping} AS municipio, COUNT(ctelefono) AS cantidad, 'CELULARES' AS tipo FROM ${filters.table} WHERE ctipo_direccion = 2 GROUP BY ${filters.grouping}`
         } else {
            query = `
            SELECT '${filters.state}' AS estado, ${filters.grouping} AS municipio, COUNT(ctelefono) AS cantidad, '${type}' AS tipo FROM ${filters.table} WHERE ctipo_direccion = ${filters.type} GROUP BY ${filters.grouping}`         
         }
         return query;
      } catch (error) {
         utils.logger('error', 'datacardModels', 'createQuery', error);
         throw `Error al generar el query para obtener la datacard`;
      }
   }
}

export default new DatacardModel();