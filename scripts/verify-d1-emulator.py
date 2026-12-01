#!/usr/bin/env python3
import argparse
import re
import subprocess
import time
import xml.etree.ElementTree as ET
from pathlib import Path

args = argparse.ArgumentParser()
args.add_argument("--adb", required=True)
args.add_argument("--serial", required=True)
args.add_argument("--apk", required=True, type=Path)
args.add_argument("--package", required=True)
args.add_argument("--output", required=True, type=Path)
options = args.parse_args()
assert re.fullmatch(r"emulator-\d+", options.serial), "Use a disposable Android emulator"
assert options.package != "com.securepay.mobile"
options.output.mkdir(parents=True, exist_ok=True)

def adb(*command, binary=False):
    result = subprocess.run([options.adb, "-s", options.serial, *command], stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE, timeout=120, check=True)
    return result.stdout if binary else result.stdout.decode().strip()

def tree():
    dump = "/sdcard/d1-mini-verification.xml"
    adb("shell", "uiautomator", "dump", dump)
    return ET.fromstring(adb("shell", "cat", dump))

def find(expected, attempts=8):
    for _ in range(attempts):
        try:
            for node in tree().iter("node"):
                if expected in (node.get("text"), node.get("content-desc"), node.get("resource-id")):
                    return node
        except (subprocess.CalledProcessError, ET.ParseError):
            pass
        time.sleep(1)
    raise AssertionError("Missing accessible Android view " + expected)

def tap(expected):
    node = find(expected)
    x1, y1, x2, y2 = map(int, re.findall(r"\d+", node.attrib["bounds"]))
    adb("shell", "input", "tap", str((x1 + x2) // 2), str((y1 + y2) // 2))

def back():
    adb("shell", "input", "keyevent", "4")

def screenshot(name):
    png = adb("exec-out", "screencap", "-p", binary=True)
    assert png[:8] == b"\x89PNG\r\n\x1a\n"
    (options.output / (name + ".png")).write_bytes(png)

apk = options.apk.resolve()
assert adb("shell", "getprop", "sys.boot_completed") == "1"
adb("shell", "cmd", "connectivity", "airplane-mode", "enable")
adb("shell", "svc", "wifi", "disable")
adb("shell", "svc", "data", "disable")
assert adb("shell", "settings", "get", "global", "airplane_mode_on") == "1"
print("PASS AOSP API " + adb("shell", "getprop", "ro.build.version.sdk") + " boot complete, airplane mode on, Wi-Fi and mobile data disabled.", flush=True)
# Install only the disconnected test package on the disposable emulator.
assert "Success" in adb("install", "-r", str(apk))
assert "Success" in adb("shell", "pm", "clear", options.package)
adb("shell", "wm", "size", "780x1688")
adb("shell", "wm", "density", "320")
print(adb("shell", "am", "start", "-W", "-n", options.package + "/.MainActivity"), flush=True)
hello = "Hello. What can I help you do?"
find(hello, attempts=16)
screenshot("home-390")
print("PASS clean installation and native homepage at 390 dp.", flush=True)

for entry, screen, shot in [
    ("Buy something", "Find something lovely. Find someone good.", "buy-390"),
    ("Sell something", "What are you selling?", "sell-390"),
    ("Pay someone or something", "Your payments", "pay-390"),
    ("Collect money", "Let's make something happen.", "collect-390"),
]:
    tap(entry)
    find(screen)
    screenshot(shot)
    back()
    find(hello)
    print("PASS native entry and Android hardware Back: " + entry, flush=True)

tap("Account")
find("Signed out")
tap("Use example account a")
find(hello)
tap("Buy something")
tap("Explore Example Solar Shop")
tap("Add to Basket")
tap("View Basket")
find("Solar floodlight 200 W")
screenshot("basket-390")
tap("Account")
find("KS-EXAMPLE-A · Fictional identifier")
tap("Use example account b")
find(hello)
tap("Account")
find("KS-EXAMPLE-B · Fictional identifier")
screenshot("account-390")
tap("Sign out of example")
find(hello)
tap("Account")
find("Signed out")
back()
tap("Buy something")
tap("Basket")
find("Your fictional Basket is empty.")
back()
back()
find(hello)
print("PASS fictional identity change clears Basket; sign-out and Android Back exercised.", flush=True)

tap("Language")
tap("Kiswahili")
back()
find("Habari. Nikusaidie na nini?")
adb("shell", "am", "force-stop", options.package)
adb("shell", "am", "start", "-W", "-n", options.package + "/.MainActivity")
find("Habari. Nikusaidie na nini?")
tap("Lugha")
tap("English")
back()
find(hello)
print("PASS SecureStore language preference across process restart.", flush=True)
tap("KS001 help")
tap("Who needs to agree?")
find("Ask each participant to review their exact terms independently. Your notes and Basket selections do not commit anyone.")
screenshot("ks001-390")
back()
adb("shell", "input", "swipe", "380", "1430", "380", "500", "360")
tap("Explore with your AI")
find("Discover where SecurePay fits your life")
tap("Copy public guide")
find("Public guide copied.")
screenshot("explore-390")
back()
find(hello)
adb("shell", "am", "start", "-W", "-a", "android.intent.action.VIEW", "-d", "securepay-mini-d1test://login")
find(hello)
print("PASS public AI guide copy, contextual KS001 and historical login deep-link rejection.", flush=True)
adb("shell", "wm", "size", "640x1600")
adb("shell", "am", "force-stop", options.package)
adb("shell", "am", "start", "-W", "-n", options.package + "/.MainActivity")
find(hello)
screenshot("home-320")
print("PASS native homepage at 320 dp, with the offline boundary enabled throughout.", flush=True)
