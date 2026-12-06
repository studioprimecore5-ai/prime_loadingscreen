-- Prime Loadingscreen | PrimeCore Studio
Config = {}

-- PrimeCore Studio banner in the server / txAdmin console on start
Config.ConsoleBanner = true

-- Check for new Prime Loadingscreen versions on start (shown in the console)
Config.VersionCheck = true

-- ACE permission needed to open the in-game editor.
-- server.cfg:  add_ace group.admin loadscreen.admin allow
Config.AcePermission = 'loadscreen.admin'

-- Chat command that opens the editor in-game
Config.EditorCommand = 'lsedit'

-- File (inside this resource) where all loading screen content is stored
Config.DataFile = 'data.json'

-- Close the loading screen automatically on 'playerSpawned'.
-- If you use a multicharacter / spawn selector, set this to false and call
--   exports['prime_loadingscreen']:Shutdown()   or   TriggerEvent('loadscreen:shutdown')
-- from your own script when the player should see the game.
Config.ShutdownOnSpawn = true

-- Safety net: force-close the loading screen this many ms after the network
-- session starts (0 = disabled). Useful if nothing ever triggers the shutdown.
Config.FallbackShutdownMs = 0

-- Limits for saved content (protects the server from huge payloads)
Config.MaxListItems = 50
Config.MaxTextLength = 2000
