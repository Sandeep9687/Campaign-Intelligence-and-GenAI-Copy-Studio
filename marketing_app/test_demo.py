#!/usr/bin/env python3
"""
Test script for Auto Demo feature
"""

import os
import sys
import yaml

def test_demo_files():
    print("=" * 60)
    print("AUTO DEMO FEATURE - TEST SCRIPT")
    print("=" * 60)
    
    base_dir = os.path.dirname(os.path.abspath(__file__))
    
    tests = {
        "Demo script YAML": os.path.join(base_dir, "demo_script.yaml"),
        "Auto Demo JavaScript": os.path.join(base_dir, "demo_assets", "auto_demo.js"),
        "Main app": os.path.join(base_dir, "app.py"),
    }
    
    all_passed = True
    
    for name, path in tests.items():
        exists = os.path.exists(path)
        status = "✓ PASS" if exists else "✗ FAIL"
        print(f"\n{status} - {name}")
        print(f"  Path: {path}")
        
        if exists:
            size = os.path.getsize(path)
            print(f"  Size: {size:,} bytes")
        else:
            all_passed = False
    
    return all_passed

def test_demo_script():
    print("\n" + "=" * 60)
    print("DEMO SCRIPT VALIDATION")
    print("=" * 60)
    
    script_path = os.path.join(os.path.dirname(__file__), "demo_script.yaml")
    
    try:
        with open(script_path, 'r') as f:
            data = yaml.safe_load(f)
        
        print(f"\n✓ YAML is valid")
        print(f"  Scenes: {len(data['scenes'])}")
        
        total_seconds = sum(int(s.get('duration_estimate', '0s').replace('s', '')) for s in data['scenes'])
        minutes = total_seconds // 60
        seconds = total_seconds % 60
        print(f"  Duration: {minutes}m {seconds}s")
        
        return True
    except Exception as e:
        print(f"\n✗ FAIL: {e}")
        return False

if __name__ == "__main__":
    r1 = test_demo_files()
    r2 = test_demo_script()
    
    if r1 and r2:
        print("\n✓ ALL TESTS PASSED\n")
        sys.exit(0)
    else:
        print("\n✗ SOME TESTS FAILED\n")
        sys.exit(1)
