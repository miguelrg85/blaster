import moment  from 'moment';
import colors  from 'colors';
import { v4 } from 'uuid';

class UtilsClass {
   constructor() {}

   logger = async (type, file, method, message) => {
      switch (type) {
         case 'error':
            console.error(colors.brightRed(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method.toUpperCase()} ::: ${message}`));
         break;
         case 'warning':
            console.warn(colors.brightYellow(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method.toUpperCase()} ::: ${message}`));
         break;
         case 'info':
            console.info(colors.brightCyan(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method.toUpperCase()} ::: ${message}`));
            break;
         case 'success':
            console.info(colors.brightGreen(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method.toUpperCase()} ::: ${message}`));
         break;
         default:
            console.log(colors.brightMagenta(`[${moment().format('YYYY-MM-DD HH:mm:ss')}] ${message}`));   
         break;
      }
   }

   getUUID = async () => {
      try {
         let uuid = v4();
         console.log(uuid);
         return uuid;
      } catch (error) {
         this.logger('error', 'utils', 'getUUID', error);
         throw error;
      }
   }
}

export default new UtilsClass();