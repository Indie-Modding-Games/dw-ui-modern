-- Reads a few names each tick and prints those that changed: "@state <kind> <name> <json>", with the start of a long
-- one in "@more" lines before it. names.lua, which record.py writes from the host schema, gives the names.

local PerTick = 120
local LastIndex = 400
-- Lists may start at 0 or 1, and some leave holes.
local Holes = 2
-- The log cuts longer lines.
local LineLength = 3000
-- The game leaves out what one call prints past 100 lines.
local LinesPerTick = 95

local printed = {}
local lines, written = {}, 0
local place = 1

local Escapes = { ['"'] = '\\"', ["\\"] = "\\\\", ["\n"] = "\\n", ["\r"] = "\\r", ["\t"] = "\\t" }

local json

local function text_json(text)
  return '"' .. text:gsub('[%c"\\]', function(letter)
    return Escapes[letter] or string.format("\\u%04x", letter:byte())
  end) .. '"'
end

local function table_json(value)
  local parts = {}
  if next(value) == nil or value[1] ~= nil then
    for index = 1, #value do
      parts[index] = json(value[index])
    end
    return "[" .. table.concat(parts, ",") .. "]"
  end
  for name, item in pairs(value) do
    parts[#parts + 1] = text_json(tostring(name)) .. ":" .. json(item)
  end
  table.sort(parts)
  return "{" .. table.concat(parts, ",") .. "}"
end

function json(value)
  local kind = type(value)
  if kind == "table" then
    return table_json(value)
  elseif kind == "string" then
    return text_json(value)
  elseif kind == "number" then
    return value == math.floor(value) and string.format("%d", value) or string.format("%.6g", value)
  end
  return kind == "boolean" and tostring(value) or "null"
end

local function note(kind, name, value)
  local text = json(value)
  local key = kind .. " " .. name
  if printed[key] ~= text and not (printed[key] == nil and text == "null") then
    printed[key] = text
    while #text > LineLength do
      lines[#lines + 1] = "@more " .. text:sub(1, LineLength)
      text = text:sub(LineLength + 1)
    end
    lines[#lines + 1] = "@state " .. key .. " " .. text
  end
end

-- "a.<n>.b.<m>" stands for every index the game gives a value.
local function each_index(pattern)
  local head, tail = pattern:match("^(.-)<[%w_]+>(.*)$")
  if not head then
    local value = ui.setting(pattern)
    note("setting", pattern, value)
    return value ~= nil
  end
  local missing, any = 0, false
  for index = 0, LastIndex do
    if each_index(head .. index .. tail) then
      missing, any = 0, true
    else
      missing = missing + 1
      if missing > Holes then
        break
      end
    end
  end
  return any
end

local function ask(call)
  local space, name = call.name:match("^([%w_]+)%.([%w_]+)$")
  local asked = _G[space] and _G[space][name]
  if not asked then
    return
  end
  for _, args in ipairs(call.args) do
    local fine, answer = pcall(asked, table.unpack(args))
    if fine then
      note("query", call.name .. json(args), answer)
    end
  end
end

local work = {}
for _, name in ipairs(Names.settings) do
  work[#work + 1] = function()
    each_index(name)
  end
end
for _, call in ipairs(Names.queries) do
  work[#work + 1] = function()
    ask(call)
  end
end
for _, screen in ipairs(Names.screens) do
  work[#work + 1] = function()
    note("screen", screen, ui.is_visible(screen))
  end
end

local function write_lines()
  for _ = 1, math.min(LinesPerTick, #lines - written) do
    written = written + 1
    print(lines[written])
  end
end

function on_tick()
  for _ = 1, PerTick do
    work[place]()
    place = place % #work + 1
  end
  write_lines()
end
