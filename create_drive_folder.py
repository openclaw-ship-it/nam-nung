"""Create a folder on Google Drive.

Usage:
    python create_drive_folder.py "trung tâm dữ liệu"
    python create_drive_folder.py "trung tâm dữ liệu" --parent <PARENT_FOLDER_ID>
    python create_drive_folder.py "trung tâm dữ liệu" --auth service --key service_account.json

Auth modes:
    oauth   (default) — uses credentials.json + token.json (user consent flow)
    service           — uses a service account JSON key file

See README.md for setup instructions.
"""

from __future__ import annotations

import argparse
import os
import sys

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google.oauth2.service_account import Credentials as ServiceCredentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

SCOPES = ["https://www.googleapis.com/auth/drive"]
FOLDER_MIME = "application/vnd.google-apps.folder"


def get_oauth_credentials(client_secrets: str, token_path: str) -> Credentials:
    creds: Credentials | None = None
    if os.path.exists(token_path):
        creds = Credentials.from_authorized_user_file(token_path, SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not os.path.exists(client_secrets):
                sys.exit(
                    f"Missing OAuth client secrets file: {client_secrets}. "
                    "Download it from Google Cloud Console (OAuth 2.0 Client ID → Desktop app)."
                )
            flow = InstalledAppFlow.from_client_secrets_file(client_secrets, SCOPES)
            creds = flow.run_local_server(port=0)
        with open(token_path, "w", encoding="utf-8") as f:
            f.write(creds.to_json())
    return creds


def get_service_credentials(key_path: str) -> ServiceCredentials:
    if not os.path.exists(key_path):
        sys.exit(f"Missing service account key file: {key_path}")
    return ServiceCredentials.from_service_account_file(key_path, scopes=SCOPES)


def find_existing_folder(service, name: str, parent_id: str | None) -> str | None:
    safe_name = name.replace("'", "\\'")
    query = (
        f"name = '{safe_name}' "
        f"and mimeType = '{FOLDER_MIME}' "
        "and trashed = false"
    )
    if parent_id:
        query += f" and '{parent_id}' in parents"
    response = (
        service.files()
        .list(q=query, spaces="drive", fields="files(id, name)", pageSize=1)
        .execute()
    )
    files = response.get("files", [])
    return files[0]["id"] if files else None


def create_folder(service, name: str, parent_id: str | None) -> dict:
    metadata: dict = {"name": name, "mimeType": FOLDER_MIME}
    if parent_id:
        metadata["parents"] = [parent_id]
    return (
        service.files()
        .create(body=metadata, fields="id, name, webViewLink, parents")
        .execute()
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Create a folder on Google Drive.")
    parser.add_argument("name", help="Folder name, e.g. 'trung tâm dữ liệu'")
    parser.add_argument(
        "--parent",
        default=None,
        help="Parent folder ID (optional; default is My Drive root).",
    )
    parser.add_argument(
        "--auth",
        choices=["oauth", "service"],
        default="oauth",
        help="Authentication mode (default: oauth).",
    )
    parser.add_argument(
        "--client-secrets",
        default="credentials.json",
        help="OAuth client secrets file (oauth mode). Default: credentials.json",
    )
    parser.add_argument(
        "--token",
        default="token.json",
        help="Cached OAuth token file (oauth mode). Default: token.json",
    )
    parser.add_argument(
        "--key",
        default="service_account.json",
        help="Service account key file (service mode). Default: service_account.json",
    )
    parser.add_argument(
        "--skip-existing",
        action="store_true",
        help="Skip creation if a folder with the same name already exists.",
    )
    args = parser.parse_args()

    if args.auth == "oauth":
        creds = get_oauth_credentials(args.client_secrets, args.token)
    else:
        creds = get_service_credentials(args.key)

    service = build("drive", "v3", credentials=creds)

    try:
        if args.skip_existing:
            existing_id = find_existing_folder(service, args.name, args.parent)
            if existing_id:
                print(f"Folder already exists. id={existing_id}")
                return

        folder = create_folder(service, args.name, args.parent)
        print("Folder created.")
        print(f"  name : {folder.get('name')}")
        print(f"  id   : {folder.get('id')}")
        link = folder.get("webViewLink")
        if link:
            print(f"  link : {link}")
    except HttpError as e:
        sys.exit(f"Google Drive API error: {e}")


if __name__ == "__main__":
    main()
