#!/bin/sh

npm install
npm run build

sudo rm -rf /var/www/pz/*
cp -r /home/pi/dev/porrazirauki-react/build/* /var/www/pz/
