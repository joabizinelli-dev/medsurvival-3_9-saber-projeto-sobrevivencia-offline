// Copia só os arquivos do app para www/ (o Capacitor não aceita webDir ".").
const fs=require('fs'),path=require('path'),r=path.join(__dirname,'..'),o=path.join(r,'www');
fs.rmSync(o,{recursive:true,force:true});fs.mkdirSync(o);
fs.readdirSync(r).filter(f=>/\.(js|css|html|webmanifest)$/.test(f)).forEach(f=>fs.copyFileSync(path.join(r,f),path.join(o,f)));
fs.cpSync(path.join(r,'icons'),path.join(o,'icons'),{recursive:true});console.log('www/ pronto:',fs.readdirSync(o).length,'itens');
