import os, re, time, json, shutil, zipfile, psutil, subprocess, threading
from datetime import datetime
from flask import Flask, request, jsonify, render_template

DIR = os.path.expanduser("~/mcserver")
XDIR = os.path.expanduser("~/xbox")
BDIR = os.path.join(DIR, "backups")
os.makedirs(BDIR, exist_ok=True)

app = Flask(__name__, template_folder=os.path.join(DIR, "templates"))
state = {"p": None, "xp": None, "t0": None, "players": set(), "logs": [], "xlogs": []}

def read_stream(proc, key, track_players=False):
    for line in proc.stdout:
        state[key] = (state[key] + [line.rstrip()])[-250:]
        if track_players:
            m1 = re.search(r"Player connected:\s*([^,]+),", line)
            m2 = re.search(r"Player disconnected:\s*([^,]+),", line)
            if m1: state["players"].add(m1.group(1).strip())
            if m2: state["players"].discard(m2.group(1).strip())
    if track_players:
        state["t0"] = None; state["players"].clear()

@app.route("/")
def index(): return render_template("glass.html")

@app.route("/api/status")
def status():
    online = state["p"] is not None and state["p"].poll() is None
    xb_on = state["xp"] is not None and state["xp"].poll() is None
    pt_on = subprocess.call(["systemctl", "is-active", "--quiet", "playit"]) == 0
    cpu, ram = 0.0, 0.0
    if online:
        try:
            pr = psutil.Process(state["p"].pid)
            cpu, ram = min(pr.cpu_percent(), 100.0), pr.memory_info().rss / 1048576
        except Exception: pass
    u, _, tot = shutil.disk_usage(DIR)
    return jsonify({
        "online": online, "xbox": xb_on, "playit": pt_on,
        "uptime": int(time.time() - state["t0"]) if online and state["t0"] else 0,
        "cpu": round(cpu, 1), "ram": round(ram, 0),
        "disk_used": round(u / 1073741824, 1), "disk_tot": round(tot / 1073741824, 1),
        "players": sorted(state["players"]), "logs": state["logs"], "xlogs": state["xlogs"]
    })

@app.route("/api/power/<act>", methods=["POST"])
def power(act):
    if act in ("start", "restart"):
        if act == "restart" and state["p"] and state["p"].poll() is None:
            state["p"].stdin.write("stop\n"); state["p"].stdin.flush(); time.sleep(2)
        if not (state["p"] and state["p"].poll() is None):
            state["players"].clear(); env = os.environ.copy(); env["LD_LIBRARY_PATH"] = "."
            state["p"] = subprocess.Popen(["./bedrock_server"], cwd=DIR, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
            state["t0"] = time.time(); threading.Thread(target=read_stream, args=(state["p"], "logs", True), daemon=True).start()
        jar = os.path.join(XDIR, "MCXboxBroadcastStandalone.jar")
        if os.path.exists(jar) and not (state["xp"] and state["xp"].poll() is None):
            state["xp"] = subprocess.Popen(["java", "-jar", jar], cwd=XDIR, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
            threading.Thread(target=read_stream, args=(state["xp"], "xlogs", False), daemon=True).start()
    elif act == "stop":
        if state["p"] and state["p"].poll() is None:
            state["p"].stdin.write("stop\n"); state["p"].stdin.flush()
        if state["xp"] and state["xp"].poll() is None:
            state["xp"].terminate(); state["xp"] = None
    return jsonify({"ok": True})

@app.route("/api/cmd", methods=["POST"])
def cmd():
    c = request.json.get("cmd", "").strip()
    if c and state["p"] and state["p"].poll() is None:
        state["p"].stdin.write(c + "\n"); state["p"].stdin.flush()
        state["logs"].append(f"> {c}")
    return jsonify({"ok": True})

@app.route("/api/backups", methods=["GET", "POST"])
def backups():
    if request.method == "POST":
        wp = os.path.join(DIR, "worlds")
        out = os.path.join(BDIR, f"backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}.zip")
        with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
            for rd, _, fs in os.walk(wp):
                for f in fs: zf.write(os.path.join(rd, f), os.path.relpath(os.path.join(rd, f), DIR))
        state["logs"].append(f"[PANEL] Saved {os.path.basename(out)}")
    return jsonify(sorted(os.listdir(BDIR), reverse=True))

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8080)
