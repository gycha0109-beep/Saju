#!/usr/bin/env python3
"""Publish only reproducibly built pilot configs to the fixed private registry."""
import json, re, subprocess

BASE = "asia-southeast1-docker.pkg.dev/myeongha/myeongha"
TAG = "linux-service-v1"
DIGEST = re.compile(r"^sha256:[a-f0-9]{64}$")

def run(*args):
    return subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")

def need(ok, reason):
    if not ok:
        raise RuntimeError(reason)

def remote(ref):
    result = run("docker", "buildx", "imagetools", "inspect", ref)
    if result.returncode:
        details = result.stdout + result.stderr
        if not re.search(r"401|403|denied|anonymous|unauthorized", details, re.I) and re.search(r"manifest unknown|: not found", details, re.I):
            return None
        raise RuntimeError("Registry read failed; no image was assumed absent.")
    match = re.search(r"^Digest:\s+(sha256:[a-f0-9]{64})\s*$", result.stdout, re.M)
    need(match, "No manifest digest")
    digest = match.group(1)
    immutable = ref.rsplit(":", 1)[0] + "@" + digest
    result = run("docker", "buildx", "imagetools", "inspect", "--raw", immutable)
    need(result.returncode == 0, "Unable to read immutable manifest.")
    data = json.loads(result.stdout)
    need(data.get("schemaVersion") == 2 and data.get("mediaType") in (
        "application/vnd.oci.image.manifest.v1+json", "application/vnd.docker.distribution.manifest.v2+json"),
        "Unexpected registry manifest format.")
    config = data.get("config", {}).get("digest", "")
    need(DIGEST.fullmatch(config) and bool(data.get("layers")), "Malformed single-platform manifest.")
    return digest, config

def local_ref(kind, build):
    return f"local/family-pilot-{kind}:{build}"

def check_local_image(kind, build):
    result = run("docker", "image", "inspect", "--format", "{{.Id}} {{.Os}}/{{.Architecture}}", local_ref(kind, build))
    fields = result.stdout.strip().split()
    need(result.returncode == 0 and len(fields) == 2 and DIGEST.fullmatch(fields[0]) and fields[1] == "linux/amd64", "Unexpected local image.")
    return fields[0]

def main():
    entries = []
    for kind in ("worker", "issuer"):
        config = check_local_image(kind, "candidate")
        need(check_local_image(kind, "recheck") == config, "Independent builds produced different configs.")
        ref = f"{BASE}/family-pilot-{kind}:{TAG}"
        state = remote(ref)
        need(state is None or state[1] == config, "Different image already registered; no overwrite.")
        entries.append((kind, config, ref, state))
    for kind, config, ref, state in entries:
        if state is None:
            need(remote(ref) is None, "Registry tag appeared after verification; no overwrite.")
            need(run("docker", "image", "tag", local_ref(kind, "candidate"), ref).returncode == 0, "Unable to tag verified image.")
            need(run("docker", "image", "push", ref).returncode == 0, "Registry write failed or is ambiguous. Verify before retrying.")
            state = remote(ref)
        need(state and state[1] == config, "Remote image config does not match.")
        print(f"{kind} verified {state[0]} config={config}", flush=True)

if __name__ == "__main__":
    main()
