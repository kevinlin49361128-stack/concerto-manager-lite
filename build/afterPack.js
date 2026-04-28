const { execSync } = require('child_process');
const path = require('path');

exports.default = async function (context) {
  if (context.electronPlatformName === 'darwin') {
    const appOutDir = context.appOutDir;
    console.log('afterPack: clearing FinderInfo and xattrs from .app bundles...');

    // Clear com.apple.FinderInfo from ALL .app directories (the root cause of signing failure)
    execSync(
      `find "${appOutDir}" -name "*.app" -type d -exec xattr -d com.apple.FinderInfo {} \\; 2>/dev/null; true`
    );

    // Also clear from all files and directories comprehensively
    execSync(`find "${appOutDir}" -exec xattr -c {} \\; 2>/dev/null; true`);

    console.log('afterPack: done');
  }
};
