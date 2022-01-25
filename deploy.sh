#!/bin/sh

npm run build

cp -r /home/pi/dev/porrazirauki-react/build/* /var/www/pz/
