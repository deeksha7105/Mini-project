"""
Setup verification script
Checks if all dependencies and configurations are in place
"""

import sys
import os

def check_python_version():
    """Check Python version"""
    version = sys.version_info
    if version.major >= 3 and version.minor >= 8:
        print("✓ Python version OK:", f"{version.major}.{version.minor}.{version.micro}")
        return True
    else:
        print("✗ Python 3.8+ required. Current:", f"{version.major}.{version.minor}")
        return False

def check_dependencies():
    """Check if required packages are installed"""
    required = ['flask', 'flask_cors', 'mysql', 'dotenv']
    missing = []
    
    for package in required:
        try:
            if package == 'mysql':
                __import__('mysql.connector')
            elif package == 'dotenv':
                __import__('dotenv')
            elif package == 'flask_cors':
                __import__('flask_cors')
            else:
                __import__(package)
            print(f"✓ {package} installed")
        except ImportError:
            print(f"✗ {package} not found")
            missing.append(package)
    
    return len(missing) == 0

def check_files():
    """Check if required files exist"""
    required_files = [
        'backend/app.py',
        'backend/models/database.py',
        'frontend/index.html',
        'frontend/spatial.html',
        'frontend/timeseries.html',
        'database/schema.sql',
        'requirements.txt'
    ]
    
    all_exist = True
    for file in required_files:
        if os.path.exists(file):
            print(f"✓ {file} exists")
        else:
            print(f"✗ {file} missing")
            all_exist = False
    
    return all_exist

def check_env_file():
    """Check if .env file exists"""
    if os.path.exists('.env'):
        print("✓ .env file exists")
        return True
    else:
        print("⚠ .env file not found (create from .env.example)")
        return False

def main():
    print("=" * 50)
    print("Extreme Precipitation Explorer - Setup Verification")
    print("=" * 50)
    print()
    
    checks = [
        ("Python Version", check_python_version),
        ("Dependencies", check_dependencies),
        ("Project Files", check_files),
        ("Environment File", check_env_file)
    ]
    
    results = []
    for name, check_func in checks:
        print(f"\n{name}:")
        print("-" * 30)
        result = check_func()
        results.append((name, result))
    
    print("\n" + "=" * 50)
    print("Summary:")
    print("=" * 50)
    
    all_passed = all(result for _, result in results)
    
    for name, result in results:
        status = "✓ PASS" if result else "✗ FAIL"
        print(f"{name}: {status}")
    
    if all_passed:
        print("\n✓ All checks passed! You're ready to run the application.")
        print("\nNext steps:")
        print("1. Set up MySQL database (see docs/SETUP_GUIDE.md)")
        print("2. Create .env file with database credentials")
        print("3. Run: python run.py")
    else:
        print("\n⚠ Some checks failed. Please fix the issues above.")
    
    return all_passed

if __name__ == '__main__':
    success = main()
    sys.exit(0 if success else 1)

