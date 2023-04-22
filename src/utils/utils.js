import bcrypt     from 'bcrypt';
import CryptoJS   from 'crypto-js';
import colors     from 'colors';
import env        from 'dotenv';
import moment     from 'moment';
import path       from 'path';
import jwt        from 'jsonwebtoken';
import { existsSync, mkdirSync } from 'node:fs';

const NODE_ENV = process.env.NODE_ENV || 'development';

env.config({
   path: path.join(__dirname, `../../.env.${NODE_ENV}`)
});

class UtilsClass {
   constructor() {}

   logger = async (type, file, method, message) => {
      switch (type) {
         case 'error':
            console.error(colors.brightRed(`(${type}) -- ${file} -> ${method} ::: ${message}`));
            return
         break;
         case 'warning':
            console.warn(colors.brightYellow(`(${type}) -- ${file} -> ${method} ::: ${message}`));
            return
         break;
         case 'info':
            console.info(colors.brightCyan(`(${type}) -- ${file} -> ${method} ::: ${message}`));
            return
            break;
         case 'success':
            console.info(colors.brightGreen(`(${type}) -- ${file} -> ${method} ::: ${message}`));
            return
         break;
         default:
            console.log(colors.brightMagenta(`${message}`));
            return
         break;
      }
   }

   decrypt = async (hash) => {
      try {
         return CryptoJS.AES.decrypt(hash, process.env.KEY).toString(CryptoJS.enc.Utf8);
      } catch (error) {
         this.logger('error', 'utils', 'decrypt', error)
         throw `Error al desencriptar la contraseña`;
      }
   }

   encrypt = async (password) => {
      try {
         const saltRounds = 10;
         return bcrypt.hashSync(password, saltRounds);
      } catch (error) {
         this.logger('error', 'utils', 'encrypt', error)
         throw `Error al encriptar la contraseña`;
      }
   }

   comparePassword = async (textPassword, hash) => {
      try {
         console.log(textPassword);
         console.log(hash);
         console.log(bcrypt.compareSync(textPassword, hash));
         return bcrypt.compareSync(textPassword, hash);
      } catch (error) {
         this.logger('error', 'utils', 'comparePassword', error)
         throw `Error al comparar la contraseña`;
      }
   }

   generateToken = async (data) => {
      try {
         const token = await jwt.sign({ exp: moment().add('8', 'hours').unix()}, process.env.KEY);
         return token;
      } catch (error) {
         this.logger('error', 'utils', 'decrypt', error);
         throw 'No se puede generar el token';
      }
   }

   validateDirectoryExists = async (directory) => {
      try {
         console.log(directory)
         if( !existsSync(directory) ) {
            mkdirSync(directory);
            return 'Directorio creado';
         } else {
            return 'El directorio ya existía'
         }
      } catch (error) {
         this.logger('error', 'utils', 'validateDirectoryExits', error);
         throw error;
      }
   }
}

export default new UtilsClass();