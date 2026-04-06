#!/bin/bash
cd /home/ubuntu/.openclaw/workspace/curated-compass
node seed.js
echo "---"
node server.js &
echo "PID: $!"
sleep 2
curl -s -o /dev/null -w "%{http_code}" http://localhost:4000/
