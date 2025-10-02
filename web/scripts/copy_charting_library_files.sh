#!/bin/sh
# Ensure this file has LF line endings and execute permissions (chmod +x script.sh)

# Exit immediately if a command exits with a non-zero status.
set -e

# --- Configuration ---
# Define the branch to clone (consider 'main' if applicable)
BRANCH="master"
# Define the repository URL
REPOSITORY_HTTPS='https://github.com/tradingview/charting_library/'
# REPOSITORY_SSH='git@github.com:tradingview/charting_library.git' # Uncomment and use this if using SSH auth

# Set the REPOSITORY variable to the desired URL (HTTPS or SSH)
REPOSITORY="$REPOSITORY_HTTPS"

# TODO: For production deployments, consider replacing LATEST_HASH logic
#       with a specific git tag or commit hash for stability.
# Example: CHARTING_LIB_VERSION="v23.045" # Or specific commit hash

# --- Authentication Note ---
# Cloning from GitHub might require authentication, especially for private repositories
# or in CI/CD environments to avoid rate limiting. Choose one method:
#
# 1. HTTPS with Personal Access Token (PAT):
#    - Generate a PAT in your GitHub settings (Developer settings > Personal access tokens).
#      Grant it the necessary scope (e.g., 'repo' for private repos).
#    - Configure Git to use the PAT. Common methods:
#      a) Credential Helper (Recommended):
#         git config --global credential.helper store # Or cache, osxkeychain, etc.
#         The first time you clone/pull, Git will ask for username (your GitHub username)
#         and password (use the PAT here). The helper stores it securely.
#      b) Embed in URL (Less Secure, Use with Caution, especially in logs):
#         REPOSITORY="https://YOUR_USERNAME:YOUR_PAT@github.com/tradingview/charting_library/"
#      c) Environment Variables (Common in CI/CD):
#         Set an environment variable (e.g., GITHUB_TOKEN) with your PAT. Some CI platforms
#         and Git versions can automatically use specific environment variables.
#         Or modify the clone URL like: REPOSITORY="https://${GITHUB_TOKEN}@github.com/..."
#    - Ensure the REPOSITORY variable above uses the 'https://' URL.
#
# 2. SSH Authentication:
#    - Generate an SSH key pair (`ssh-keygen`).
#    - Add the public key (`~/.ssh/id_rsa.pub` or similar) to your GitHub account settings
#      (SSH and GPG keys) or as a Deploy Key in the repository's settings.
#    - Ensure your SSH agent is running and has the private key added (`ssh-add ~/.ssh/id_rsa`).
#    - Uncomment the REPOSITORY_SSH variable above and set REPOSITORY = "$REPOSITORY_SSH".
#    - SSH is often preferred for automated systems as it avoids exposing tokens directly.
#
# Choose the method appropriate for your environment and security requirements.
# This script *assumes* authentication is handled externally (e.g., by credential helper or SSH agent).
# --- End Authentication Note ---


# --- Helper Function ---
# Removes a directory if it exists.
remove_if_directory_exists() {
  # Check if the argument is provided and is a directory
  if [ -n "$1" ] && [ -d "$1" ]; then
    echo "Removing existing directory: $1"
    rm -Rf "$1"
  fi
}

# --- Main Logic ---

echo "Fetching latest commit hash from $REPOSITORY on branch $BRANCH..."
# Get the latest commit hash for the specified branch
# Note: ls-remote might also require authentication for private repos
LATEST_HASH=$(git ls-remote "$REPOSITORY" "refs/heads/$BRANCH" | cut -f1)

# Validate if LATEST_HASH was retrieved
if [ -z "$LATEST_HASH" ]; then
  echo "Error: Could not retrieve the latest commit hash for branch '$BRANCH' from $REPOSITORY."
  echo "Check repository URL, branch name, network connection, and authentication."
  exit 1
fi
echo "Latest commit hash: $LATEST_HASH"

# Define the temporary clone directory name
CLONE_DIR="charting_library_temp_$LATEST_HASH"

# Clean up any previous temporary clone directory for this hash
remove_if_directory_exists "$CLONE_DIR"

echo "Cloning repository ($REPOSITORY branch $BRANCH) shallowly..."
# Clone only the latest commit of the specified branch into the temp directory
git clone -q --depth 1 --branch "$BRANCH" "$REPOSITORY" "$CLONE_DIR"

# Define target directories
TARGET_PUBLIC_LIB="src/public/charting_library"
TARGET_PUBLIC_DATA="src/public/datafeeds"

echo "Preparing target directories..."
# Clean up existing target directories before copying new content
remove_if_directory_exists "$TARGET_PUBLIC_LIB"
remove_if_directory_exists "$TARGET_PUBLIC_DATA"
remove_if_directory_exists "$TARGET_APP_LIB"

echo "Copying charting_library files..."
# Copy files from the temporary clone to their final destinations
cp -r "$CLONE_DIR/charting_library" "src/public/"
cp -r "$CLONE_DIR/datafeeds" "src/public/"


echo "Cleaning up temporary clone directory..."
# Clean up the temporary clone directory
remove_if_directory_exists "$CLONE_DIR"

echo "Charting Library update process completed successfully."

exit 0