const vscode = require("vscode");

function activate(context) {
  // Register the manual fold command
  const commandDisposable = vscode.commands.registerCommand(
    "regionFold.foldRegions",
    () => {
      const editor = vscode.window.activeTextEditor;
      if (editor) {
        foldRegions(editor);
      }
    }
  );

  // Use onDidChangeActiveTextEditor for better timing
  const disposable1 = vscode.window.onDidChangeActiveTextEditor((editor) => {
    if (editor) {
      foldRegions(editor);
    }
  });

  // Also handle when documents are opened
  const disposable2 = vscode.workspace.onDidOpenTextDocument((doc) => {
    // Add a small delay to ensure editor is ready
    setTimeout(() => {
      const editor = vscode.window.activeTextEditor;
      if (editor && editor.document === doc) {
        foldRegions(editor);
      }
    }, 100);
  });

  context.subscriptions.push(commandDisposable, disposable1, disposable2);

  // Fold regions in currently active editor on activation
  if (vscode.window.activeTextEditor) {
    foldRegions(vscode.window.activeTextEditor);
  }
}

function foldRegions(editor) {
  try {
    const doc = editor.document;
    const config = vscode.workspace.getConfiguration("regionFold");
    const regionNames = config.get("regionNames", []);
    const foldOnOpen = config.get("foldOnOpen", true);
    const delay = config.get("delay", 200);

    if (!regionNames.length || !foldOnOpen) return;

    const languageId = doc.languageId;
    const lines = doc.getText().split("\n");
    const foldingRanges = [];

    regionNames.forEach((name) => {
      const regions = findRegions(lines, name, languageId);
      foldingRanges.push(...regions);
    });

    // Apply folding with configurable delay to ensure editor is ready
    if (foldingRanges.length > 0) {
      setTimeout(() => {
        // Save the current cursor position and selection
        const originalSelection = editor.selection;

        // Process each region for folding
        foldingRanges.forEach((range, index) => {
          setTimeout(() => {
            const startPos = new vscode.Position(range.start, 0);
            const endPos = new vscode.Position(range.end, 0);
            const selection = new vscode.Selection(startPos, endPos);

            // Temporarily set selection for folding
            editor.selection = selection;
            vscode.commands.executeCommand("editor.fold").then(() => {
              // Restore original selection after each fold operation
              if (index === foldingRanges.length - 1) {
                // This is the last region, restore the selection
                setTimeout(() => {
                  editor.selection = originalSelection;
                }, 10);
              }
            });
          }, index * 10); // Small delay between each fold to avoid conflicts
        });
      }, delay);
    }
  } catch (error) {
    console.error("RegionFold: Error folding regions:", error);
  }
}

function findRegions(lines, regionName, languageId) {
  const regions = [];
  const regionPatterns = getRegionPatterns(languageId, regionName);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Check if this line starts a region
    const isRegionStart = regionPatterns.start.some((pattern) =>
      line.includes(pattern)
    );

    if (isRegionStart) {
      // Find the corresponding end region
      const endLineIndex = findEndRegion(lines, i + 1, regionPatterns.end);

      if (endLineIndex !== -1) {
        regions.push({
          start: i,
          end: endLineIndex,
        });
      }
    }
  }

  return regions;
}

function findEndRegion(lines, startIndex, endPatterns) {
  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();

    const isRegionEnd = endPatterns.some((pattern) => line.includes(pattern));

    if (isRegionEnd) {
      return i;
    }
  }
  return -1; // No end region found
}

function getRegionPatterns(languageId, regionName) {
  const patterns = {
    start: [],
    end: [],
  };

  switch (languageId) {
    case "cpp":
    case "c":
      patterns.start.push(`#pragma region ${regionName}`);
      patterns.end.push(`#pragma endregion`);
      // Also support // style for C/C++
      patterns.start.push(`// region ${regionName}`);
      patterns.end.push(`// endregion`);
      break;

    case "csharp":
      patterns.start.push(`#region ${regionName}`);
      patterns.end.push(`#endregion`);
      break;

    case "javascript":
    case "typescript":
    case "java":
      patterns.start.push(`// region ${regionName}`);
      patterns.end.push(`// endregion`);
      break;

    case "python":
      patterns.start.push(`# region ${regionName}`);
      patterns.end.push(`# endregion`);
      break;

    default:
      // Generic support for multiple comment styles
      patterns.start.push(`// region ${regionName}`);
      patterns.start.push(`# region ${regionName}`);
      patterns.start.push(`<!-- region ${regionName} -->`);
      patterns.end.push(`// endregion`);
      patterns.end.push(`# endregion`);
      patterns.end.push(`<!-- endregion -->`);
      break;
  }

  return patterns;
}

function deactivate() {}

module.exports = { activate, deactivate };
