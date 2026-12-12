# Store the Hostinger mailbox password on the VPS without placing it in source,
# shell history, process arguments or terminal output.
$ErrorActionPreference = 'Stop'
$ssh = (Get-Command ssh.exe -ErrorAction Stop).Source
$securePassword = Read-Host 'Hostinger mailbox password for contact@monarquegrp.com (hidden input)' -AsSecureString
if ($securePassword.Length -eq 0) { throw 'The mailbox password cannot be empty.' }

$passwordPointer = [IntPtr]::Zero
$plainPassword = $null
$payload = $null
try {
    $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    $encodedPassword = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($plainPassword))
    $payload = @(
        'CONTACT_RELAY_HOST=127.0.0.1'
        'CONTACT_RELAY_PORT=4177'
        'CONTACT_ALLOWED_ORIGINS=https://monarquegrp.com'
        'CONTACT_RECIPIENT=contact@monarquegrp.com'
        'SMTP_HOST=smtp.hostinger.com'
        'SMTP_PORT=465'
        'SMTP_USER=contact@monarquegrp.com'
        "SMTP_PASSWORD_BASE64=$encodedPassword"
    ) -join "`n"

    $remoteCommand = 'set -eu; umask 077; cat > /etc/monarque-contact-relay.env; chown root:root /etc/monarque-contact-relay.env; chmod 600 /etc/monarque-contact-relay.env; test $(stat -c %a /etc/monarque-contact-relay.env) = 600; test $(stat -c %U:%G /etc/monarque-contact-relay.env) = root:root; echo SMTP_SECRET_STORED'
    $start = New-Object System.Diagnostics.ProcessStartInfo
    $start.FileName = $ssh
    # ProcessStartInfo.ArgumentList is unavailable in Windows PowerShell 5.1/.NET Framework.
    $start.Arguments = '-T kit-service "' + $remoteCommand + '"'
    $start.UseShellExecute = $false
    $start.RedirectStandardInput = $true
    $start.RedirectStandardOutput = $true
    $process = [Diagnostics.Process]::new()
    $process.StartInfo = $start
    [void]$process.Start()
    $process.StandardInput.Write($payload)
    $process.StandardInput.Close()
    $result = $process.StandardOutput.ReadToEnd()
    $process.WaitForExit()
    if ($process.ExitCode -ne 0 -or $result -notmatch 'SMTP_SECRET_STORED') {
        throw 'Could not confirm secure installation of the SMTP environment file.'
    }
    Write-Host 'SMTP secret stored on the VPS with root-only permissions.'
}
finally {
    if ($passwordPointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
    }
    if ($securePassword) { $securePassword.Dispose() }
    $plainPassword = $null
    $payload = $null
}
