# RegionFold

**RegionFold** automatically folds specified code regions when you open a file in VS Code.
I made this for my [codeforces template](https://github.com/Aryan10/template) but you can use it for anything.

## Features

* Auto-folds regions by name across multiple languages (C++, C#, Java, JS/TS, Python).
* Supports common region formats (`#region / #endregion`, `#pragma region / endregion`, etc.).
* Fully configurable list of region names.

## Install

1. Clone repo & open in VS Code.
2. Run:

   ```bash
   vsce package
   ```
3. Install the generated `.vsix` via Command Palette → `Extensions: Install from VSIX...`.

## Usage Examples

### C/C++
```cpp
// region TEMPLATE
template<typename T>
class MyTemplate {
    // implementation
};
// endregion

#pragma region DEBUG
void debugFunction() {
    // debug code
}
#pragma endregion
```

## Settings

```json
{
  "regionFold.regionNames": ["TEMPLATE", "DEBUG"],
  "regionFold.foldOnOpen": true,
  "regionFold.delay": 200
}
```