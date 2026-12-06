fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'Prime Loadingscreen'
author 'PrimeCore Studio | https://discord.gg/BAThtnjh5F'
description 'Prime Loadingscreen by PrimeCore Studio - video/image background, music, rules, staff, news, in-game editor'
version '1.0.0'

-- Loading screen (shown while the player joins)
loadscreen 'html/index.html'
loadscreen_manual_shutdown 'yes'
loadscreen_cursor 'yes'

-- In-game editor UI (opened with /lsedit)
ui_page 'html/editor.html'

shared_script 'config.lua'
server_scripts {
    'server.lua',
    'prime_version.lua',
}
client_script 'client.lua'

files {
    'data.json',
    'html/index.html',
    'html/style.css',
    'html/script.js',
    'html/editor.html',
    'html/editor.css',
    'html/editor.js',
    'html/assets/*',
    'html/music/*',
    'html/videos/*'
}
