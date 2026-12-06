-- Prime Loadingscreen | PrimeCore Studio
---------------------------------------------------------------------
-- Loading screen shutdown
---------------------------------------------------------------------
local isShutdown = false

local function shutdownLoadingScreen()
    if isShutdown then return end
    isShutdown = true
    CreateThread(function()
        -- tell the loading screen to fade music + screen out
        SendLoadingScreenMessage(json.encode({ action = 'fadeOut' }))
        Wait(1200)
        ShutdownLoadingScreenNui()
    end)
end

if Config.ShutdownOnSpawn then
    AddEventHandler('playerSpawned', shutdownLoadingScreen)
end

AddEventHandler('loadscreen:shutdown', shutdownLoadingScreen)
exports('Shutdown', shutdownLoadingScreen)

if Config.FallbackShutdownMs and Config.FallbackShutdownMs > 0 then
    CreateThread(function()
        while not NetworkIsSessionStarted() do Wait(500) end
        Wait(Config.FallbackShutdownMs)
        shutdownLoadingScreen()
    end)
end

---------------------------------------------------------------------
-- In-game editor
---------------------------------------------------------------------
RegisterNetEvent('loadscreen:openEditor', function(data, meta)
    meta = meta or {}
    meta.playerName = GetPlayerName(PlayerId())
    SetNuiFocus(true, true)
    SendNUIMessage({ action = 'open', data = data, meta = meta })
end)

RegisterNetEvent('loadscreen:saved', function(ok, msg)
    SendNUIMessage({ action = 'saved', ok = ok, msg = msg })
end)

RegisterNUICallback('save', function(data, cb)
    TriggerServerEvent('loadscreen:save', data)
    cb('ok')
end)

RegisterNUICallback('close', function(_, cb)
    SetNuiFocus(false, false)
    cb('ok')
end)

AddEventHandler('onResourceStop', function(res)
    if res == GetCurrentResourceName() then SetNuiFocus(false, false) end
end)
