# Fabrica - snap build factory

Fabrica is a web service to be run on an lxd appliance. It spawns a
web application that allows you to point to cloneable git trees, initializes
lxd and builds snap packages of the provided source trees.

Once the snap is installed, it needs its interfaces to be connected:
```bash
snap install lxd
sudo lxd init # hit enter for all questions

sudo snap install fabrica

sudo snap connect fabrica:lxd lxd:lxd
sudo snap connect fabrica:mount-observe :mount-observe
sudo snap connect fabrica:system-observe :system-observe
sudo snap connect fabrica:ssh-keys :ssh-keys
```

## Options
Fabrica has a configuration option that may be useful for a development environment:
- `debug=true`: (default false) if a build fails, the LXD container is retained for debugging

Options can be set using a `snap set` command e.g.
```
sudo snap set fabrica debug=true
```

If the `debug` option is used, the container will need to be deleted manually to
recover disk space.

## Development Environment
The main build infrastructure is [snapcraft](https://snapcraft.io): the
[snapcraft.yaml](snap/snapcraft.yaml) builds the Go backend and the web
frontend (npm/vite) as parts of the snap, so consuming the source does
not require building the npm or go parts standalone. The only
prerequisite for a full build is snapcraft itself:
```
sudo snap install snapcraft --classic
snapcraft pack
```
The name of the snap needs to be modified in snapcraft.yaml if you want
to build your own variant.

For testing purposes, the application can also be run directly via:
```
go run fabrica.go
```

Standalone development of the individual parts is supported as well and
needs Go 1.27.* and npm installed (on Ubuntu both are available as
snaps: `sudo snap install go --classic` and `sudo snap install node
--classic`).

### Building the web pages
The web pages use [Vite](https://vitejs.dev) with React 19.
 ```
cd webapp
npm install
npm run build
```
The build output lands in `webapp/dist/` and is served by the backend
from `./static` (see the react part in [snapcraft.yaml](snap/snapcraft.yaml)).

### Running the tests
The webapp has a small [vitest](https://vitest.dev) smoke test suite:
```
cd webapp
npm test
```

### Dependency security check
`tests/security-check.py` is the local stand-in for GitHub Dependabot.
It scans both ecosystems -- `npm audit` for the webapp and
[govulncheck](https://go.dev/blog/govulncheck) for the Go modules -- and
follows the same policy Dependabot alerts follow:

* vulnerabilities **with a known fix** make the check FAIL (exit 1);
* advisories the vulnerability database has **no fixed version for yet**
  (this happens for pseudo-version modules like `github.com/canonical/lxd`,
  where the upstream fix is merged but the DB never recorded a fixed
  version) are reported as WARN but do not fail the run.

```
tests/security-check.py          # human readable report
tests/security-check.py --json   # machine readable report
```

govulncheck needs to be installed once (`go install
golang.org/x/vuln/cmd/govulncheck@latest`). The script looks for it on
PATH and in the go binary directory -- $GOBIN, $GOPATH/bin, or the
values reported by `go env` -- so snap-installed go toolchains work
without exporting anything. The first run downloads the vulnerability
database and may take a minute.

A missing toolchain is reported as *skipped*, never as clean: the run
then ends with `RESULT: INCOMPLETE` naming the ecosystems that could not
be scanned, so a "PASS" always means both ecosystems were actually
checked.

## API
The application provides an [open API](docs/API.md) that allows it to be integrated with other
services and scripts.

## Credits
Icons provided by [Font Awesome](https://fontawesome.com/)
