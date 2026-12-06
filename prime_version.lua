--[[
    PrimeCore Studio — console banner + update check
    Printed once when this resource starts (server console / txAdmin).
    If several PrimeCore resources run on the same server, only the first one prints
    the big logo and the others print a compact block, so the console stays clean.
]]

local PRIME = {
    product   = 'Prime Loadingscreen',
    tagline   = 'video, music, rules, staff & news',
    -- version is read from fxmanifest ('version')
    url       = 'https://gist.githubusercontent.com/studioprimecore5-ai/4415325350c97c050e573c997e3ce072/raw/prime_loadingscreen.json',
    banner    = Config.ConsoleBanner ~= false,          -- false = no banner (an update warning is still printed)
    check     = Config.VersionCheck ~= false,           -- false = do not check for updates
}

local RES = GetCurrentResourceName()
local DISCORD = 'https://discord.gg/BAThtnjh5F'
local WEBSITE = 'https://primecorestudio.shop'
local WIDTH = 72

local ART = {
    "  ^5██████╗ ██████╗ ██╗███╗   ███╗███████╗ ^7 ██████╗ ██████╗ ██████╗ ███████╗",
    "  ^5██╔══██╗██╔══██╗██║████╗ ████║██╔════╝ ^7██╔════╝██╔═══██╗██╔══██╗██╔════╝",
    "  ^5██████╔╝██████╔╝██║██╔████╔██║█████╗   ^7██║     ██║   ██║██████╔╝█████╗  ",
    "  ^5██╔═══╝ ██╔══██╗██║██║╚██╔╝██║██╔══╝   ^7██║     ██║   ██║██╔══██╗██╔══╝  ",
    "  ^5██║     ██║  ██║██║██║ ╚═╝ ██║███████╗ ^7╚██████╗╚██████╔╝██║  ██║███████╗",
    "  ^5╚═╝     ╚═╝  ╚═╝╚═╝╚═╝     ╚═╝╚══════╝ ^7 ╚═════╝ ╚═════╝ ╚═╝  ╚═╝╚══════╝",
}

local function center(text)
    return string.rep(' ', math.max(0, math.floor((WIDTH - #text) / 2))) .. text
end

local function detectFramework()
    if GetResourceState('qbx_core') == 'started' then return 'Qbox' end
    if GetResourceState('qb-core') == 'started' then return 'QBCore' end
    if GetResourceState('es_extended') == 'started' then return 'ESX' end
    return 'Standalone'
end

local function state(name)
    local s = GetResourceState(name)
    if s == 'started' then return '^2running^7' end
    if s == 'missing' then return '^1missing^7' end
    return '^3' .. s .. '^7'
end

local function parseVersion(v)
    local out = {}
    for n in tostring(v or '0'):gmatch('%d+') do out[#out + 1] = tonumber(n) end
    return out
end

--- true when version b is newer than a
local function isNewer(a, b)
    local x, y = parseVersion(a), parseVersion(b)
    for i = 1, math.max(#x, #y) do
        local p, q = x[i] or 0, y[i] or 0
        if q ~= p then return q > p end
    end
    return false
end

local function checkVersion(current, cb)
    if not PRIME.check or PRIME.url == '' then return cb({ status = 'off' }) end

    local done = false
    local function finish(info) if done then return end done = true; cb(info) end

    PerformHttpRequest(PRIME.url, function(code, body)
        if code ~= 200 or not body then return finish({ status = 'error' }) end
        local ok, data = pcall(json.decode, body)
        if not ok or type(data) ~= 'table' or not data.version then return finish({ status = 'error' }) end

        local status = 'latest'
        if isNewer(current, data.version) then status = 'outdated'
        elseif isNewer(data.version, current) then status = 'newer' end

        finish({
            status = status,
            latest = tostring(data.version),
            download = data.download,
            changelog = type(data.changelog) == 'table' and data.changelog or nil,
        })
    end, 'GET', '', { ['Accept'] = 'application/json' })

    SetTimeout(8000, function() finish({ status = 'error' }) end)
end

local function versionText(info)
    if info.status == 'latest' then return '^2✓ latest^7' end
    if info.status == 'outdated' then return ('^3⚠ update available → v%s^7'):format(info.latest) end
    if info.status == 'newer' then return '^6dev build^7' end
    if info.status == 'error' then return '^9(could not check for updates)^7' end
    return ''
end

local function updateBlock(lines, version, info, rule)
    if info.status ~= 'outdated' then return end
    lines[#lines + 1] = ('    ^3UPDATE AVAILABLE^7  v%s ^9→^7 ^2v%s^7'):format(version, info.latest)
    if info.changelog then
        for i = 1, math.min(#info.changelog, 6) do
            lines[#lines + 1] = ('      ^5•^7 %s'):format(tostring(info.changelog[i]))
        end
    end
    lines[#lines + 1] = ('    ^5Download^7  ^4%s^7'):format(info.download or WEBSITE)
    lines[#lines + 1] = rule
end

local function infoLines(lines, version, info)
    local pad = string.rep(' ', math.max(1, 18 - #PRIME.product))
    lines[#lines + 1] = ('    ^5◆^7 %s%s^7v%s  %s'):format(PRIME.product, pad, version, versionText(info))
    lines[#lines + 1] = ('    ^5◆^7 Framework         ^7%s'):format(detectFramework())
    lines[#lines + 1] = ('    ^5◆^7 In-game editor    ^7/%s  ^9(ace: %s)^7'):format(Config.EditorCommand or 'lsedit', Config.AcePermission or 'loadscreen.admin')
    lines[#lines + 1] = ('    ^5◆^7 Close on spawn    %s'):format(Config.ShutdownOnSpawn and '^2ON^7' or '^3OFF^7 ^9(use exports Shutdown)^7')
end

local function printBanner(version, info)
    local rule = '  ^9' .. string.rep('─', WIDTH) .. '^7'
    local lines = {}

    -- the first PrimeCore resource on the server prints the big logo, the rest stay compact
    local first = not GlobalState['primecore:banner']
    GlobalState['primecore:banner'] = true

    if first then
        lines = { '', rule, '' }
        for i = 1, #ART do lines[#lines + 1] = ART[i] .. '^7' end
        lines[#lines + 1] = ''
        lines[#lines + 1] = '  ^5' .. center('S  T  U  D  I  O') .. '^7'
        lines[#lines + 1] = ''
        lines[#lines + 1] = rule
        infoLines(lines, version, info)
        lines[#lines + 1] = rule
        updateBlock(lines, version, info, rule)
        lines[#lines + 1] = ('    ^5Discord^7   ^4%s^7'):format(DISCORD)
        lines[#lines + 1] = ('    ^5Website^7   ^4%s^7'):format(WEBSITE)
        lines[#lines + 1] = rule
        lines[#lines + 1] = ''
    else
        lines = { rule, ('  ^5PRIME^7CORE ^9·^7 %s ^9— %s^7'):format(PRIME.product, PRIME.tagline) }
        infoLines(lines, version, info)
        lines[#lines + 1] = rule
        updateBlock(lines, version, info, rule)
    end

    print(table.concat(lines, '\n'))
end

CreateThread(function()
    Wait(1200) -- let the start-up spam pass first
    local version = GetResourceMetadata(RES, 'version', 0) or GetResourceMetadata(RES, 'version', 0) or '0.0.0'
    checkVersion(version, function(info)
        if PRIME.banner then
            printBanner(version, info)
        elseif info.status == 'outdated' then
            print(('^3[%s] Update available: v%s → v%s^7  %s'):format(PRIME.product, version, info.latest, info.download or WEBSITE))
        end
    end)
end)
