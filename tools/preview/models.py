"""The models of the Digimon for the simulator, which draws them as the game would lend them.

Each one is a small JSON file with its mesh, its pictures and its idle clip, out of the model.glb of the player's packs.
content.py calls it. Like all of build/, none of it goes into the repository.
"""
import array, base64, json, struct

IDLE = "anim_00"
HEADER = 20
CHUNK = 8
# A number in a glTF file: how Python reads it and its bytes.
NUMBERS = {5121: ("B", 1), 5123: ("H", 2), 5125: ("I", 4), 5126: ("f", 4)}
WIDTHS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def packed(kind, values):
    return base64.b64encode(array.array(kind, values).tobytes()).decode()


class Glb:
    def __init__(self, file):
        content = file.read_bytes()
        length = struct.unpack_from("<I", content, HEADER - CHUNK)[0]
        self.json = json.loads(content[HEADER:HEADER + length])
        self.data = content[HEADER + length + CHUNK:]

    def view(self, number):
        view = self.json["bufferViews"][number]
        start = view.get("byteOffset", 0)
        return self.data[start:start + view["byteLength"]], view.get("byteStride", 0)

    def numbers(self, number):
        accessor = self.json["accessors"][number]
        kind, size = NUMBERS[accessor["componentType"]]
        width = WIDTHS[accessor["type"]]
        data, stride = self.view(accessor["bufferView"])
        start = accessor.get("byteOffset", 0)
        row = struct.Struct(f"<{width}{kind}")
        step = stride or size * width
        return [value for at in range(accessor["count"]) for value in row.unpack_from(data, start + at * step)]


def part(glb, primitive):
    attributes = primitive["attributes"]
    joints, weights = glb.numbers(attributes["JOINTS_0"]), glb.numbers(attributes["WEIGHTS_0"])
    material = glb.json["materials"][primitive["material"]]
    texture = glb.json["textures"][material["pbrMetallicRoughness"]["baseColorTexture"]["index"]]
    picture, _ = glb.view(glb.json["images"][texture["source"]]["bufferView"])
    return {
        "points": packed("f", glb.numbers(attributes["POSITION"])),
        "cuts": packed("f", glb.numbers(attributes["TEXCOORD_0"])),
        # The original's models are made of stiff pieces: each point follows one bone.
        "bones": packed("B", [joints[at + max(range(4), key=lambda way: weights[at + way])]
                              for at in range(0, len(joints), 4)]),
        "corners": packed("H", glb.numbers(primitive["indices"])),
        "picture": "data:image/png;base64," + base64.b64encode(picture).decode(),
    }


def slim(file):
    glb = Glb(file)
    skin = glb.json["skins"][0]
    clip = next(one for one in glb.json["animations"] if one["name"] == IDLE)
    root = clip.get("extras", {}).get("rootMotionNode", -1)
    moves, length = [], 0
    for channel in clip["channels"]:
        target, sampler = channel["target"], clip["samplers"][channel["sampler"]]
        times = glb.numbers(sampler["input"])
        length = max(length, times[-1])
        # It stays where it stands, whatever the clip moves it.
        if target["path"] == "scale" or (target["path"], target["node"]) == ("translation", root):
            continue
        moves.append({"node": target["node"], "path": target["path"], "times": packed("f", times),
                      "values": packed("f", glb.numbers(sampler["output"]))})
    return {
        "parts": [part(glb, primitive) for primitive in glb.json["meshes"][0]["primitives"]],
        "nodes": [{"children": node.get("children", []), "translation": node.get("translation", [0, 0, 0]),
                   "rotation": node.get("rotation", [0, 0, 0, 1])} for node in glb.json["nodes"]],
        "roots": glb.json["scenes"][0]["nodes"],
        "bones": skin["joints"],
        "rest": packed("f", glb.numbers(skin["inverseBindMatrices"])),
        "moves": moves,
        "length": length,
    }


def models(packs, out):
    """The models of all the packs, the highest one over the others, by the name that the game would lend them."""
    found = {file.parent.name: file for pack in packs for file in sorted(pack.glob("digimon/*/model.glb"))}
    out.mkdir(parents=True, exist_ok=True)
    for species, file in found.items():
        try:
            (out / f"{species}.json").write_text(json.dumps(slim(file), separators=(",", ":")))
        except (KeyError, StopIteration, struct.error) as error:
            print(f"no model of {species}: {error!r}")
    print(f"{len(found)} models")
