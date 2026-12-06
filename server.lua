-- Prime Loadingscreen | PrimeCore Studio
local RES = GetCurrentResourceName()
local Data = {}

---------------------------------------------------------------------
-- Load / save
---------------------------------------------------------------------
local function loadData()
    local raw = LoadResourceFile(RES, Config.DataFile)
    local ok, decoded = pcall(json.decode, raw or '')
    if ok and type(decoded) == 'table' then
        Data = decoded
        print(('^2[%s]^7 Loaded %s'):format(RES, Config.DataFile))
    else
        Data = {}
        print(('^1[%s]^7 Could not read %s - using empty content'):format(RES, Config.DataFile))
    end
end

local function saveData()
    local encoded = json.encode(Data, { indent = true })
    return SaveResourceFile(RES, Config.DataFile, encoded, -1)
end

---------------------------------------------------------------------
-- Sanitizing (never trust what the client sends)
---------------------------------------------------------------------
local function str(v, max)
    if type(v) ~= 'string' and type(v) ~= 'number' then return '' end
    return tostring(v):sub(1, max or Config.MaxTextLength)
end

local function list(v)
    if type(v) ~= 'table' then return {} end
    local out = {}
    for i = 1, math.min(#v, Config.MaxListItems) do out[#out + 1] = v[i] end
    return out
end

local function sanitize(d)
    d = type(d) == 'table' and d or {}
    local g = type(d.general) == 'table' and d.general or {}
    local m = type(d.music) == 'table' and d.music or {}

    local out = {
        general = {
            serverName  = str(g.serverName, 80),
            tagline     = str(g.tagline, 200),
            logo        = str(g.logo, 500),
            accentColor = str(g.accentColor, 20),
            statusLabel = str(g.statusLabel, 40),
            discord     = str(g.discord, 300),
            tiktok      = str(g.tiktok, 300),
            youtube     = str(g.youtube, 300),
            instagram   = str(g.instagram, 300),
            website     = str(g.website, 300),
            backgrounds = {},
            backgroundType = (g.backgroundType == 'video' or g.backgroundType == 'gradient') and g.backgroundType or 'image',
            backgroundVideo = str(g.backgroundVideo, 500),
            videoSound = g.videoSound == true,
            videoVolume = math.max(0, math.min(1, tonumber(g.videoVolume) or 0.3)),
        },
        music = {
            enabled = m.enabled ~= false,
            shuffle = m.shuffle == true,
            volume  = math.max(0, math.min(1, tonumber(m.volume) or 0.3)),
            tracks  = {},
        },
        rules = {}, staff = {}, news = {}, tips = {}, keybinds = {},
    }

    for _, url in ipairs(list(g.backgrounds)) do
        local s = str(url, 500)
        if s ~= '' then out.general.backgrounds[#out.general.backgrounds + 1] = s end
    end
    for _, t in ipairs(list(m.tracks)) do
        if type(t) == 'table' and str(t.url) ~= '' then
            out.music.tracks[#out.music.tracks + 1] = {
                title = str(t.title, 120), artist = str(t.artist, 120), url = str(t.url, 500), cover = str(t.cover, 500)
            }
        end
    end
    for _, r in ipairs(list(d.rules)) do
        local s = str(r, 500)
        if s ~= '' then out.rules[#out.rules + 1] = s end
    end
    for _, s in ipairs(list(d.staff)) do
        if type(s) == 'table' and str(s.name) ~= '' then
            out.staff[#out.staff + 1] = {
                name = str(s.name, 60), role = str(s.role, 60), avatar = str(s.avatar, 500)
            }
        end
    end
    for _, n in ipairs(list(d.news)) do
        if type(n) == 'table' and str(n.title) ~= '' then
            out.news[#out.news + 1] = {
                title = str(n.title, 150), date = str(n.date, 30), body = str(n.body)
            }
        end
    end
    for _, k in ipairs(list(d.keybinds)) do
        if type(k) == 'table' and str(k.key) ~= '' then
            out.keybinds[#out.keybinds + 1] = { key = str(k.key, 20), action = str(k.action, 80) }
        end
    end
    for _, t in ipairs(list(d.tips)) do
        local s = str(t, 300)
        if s ~= '' then out.tips[#out.tips + 1] = s end
    end
    return out
end

---------------------------------------------------------------------
-- Send content to the loading screen of every joining player
---------------------------------------------------------------------
AddEventHandler('playerConnecting', function(name, _, deferrals)
    deferrals.defer()
    Wait(0)
    deferrals.handover({
        lsConfig = Data,
        playerName = name,
        players = #GetPlayers(),
        maxPlayers = GetConvarInt('sv_maxclients', 48),
    })
    deferrals.done()
end)

---------------------------------------------------------------------
-- In-game editor
---------------------------------------------------------------------
local function isAdmin(src)
    return src == 0 or IsPlayerAceAllowed(src, Config.AcePermission)
end

RegisterCommand(Config.EditorCommand, function(src)
    if src == 0 then
        print('This command opens a UI - use it in-game.')
        return
    end
    if not isAdmin(src) then
        TriggerClientEvent('chat:addMessage', src, { args = { '^1Prime', 'You do not have permission.' } })
        return
    end
    TriggerClientEvent('loadscreen:openEditor', src, Data, {
        players = #GetPlayers(),
        maxPlayers = GetConvarInt('sv_maxclients', 48),
    })
end, false)

RegisterNetEvent('loadscreen:save', function(newData)
    local src = source
    if not isAdmin(src) then
        print(('^1[%s]^7 %s tried to save without permission'):format(RES, GetPlayerName(src) or src))
        return
    end
    Data = sanitize(newData)
    local ok = saveData()
    TriggerClientEvent('loadscreen:saved', src, ok, ok and 'Saved! New players will see the changes.' or 'Save failed (check server console).')
    if ok then
        print(('^2[%s]^7 Content updated by %s'):format(RES, GetPlayerName(src) or src))
    end
end)

-- Console: reload data.json after editing it by hand
RegisterCommand('lsreload', function(src)
    if not isAdmin(src) then return end
    loadData()
end, true)

loadData()
