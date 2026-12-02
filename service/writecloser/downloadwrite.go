package writecloser

import (
	"github.com/ogra1/fabrica/datastore"
	"log"
	"strings"
	"sync"
)

// DownloadWriteCloser writes log lines to the database
type DownloadWriteCloser struct {
	lock      sync.RWMutex
	BuildID   string
	Datastore datastore.Datastore
	filename  string
}

// NewDownloadWriteCloser creates a new database write-closer
func NewDownloadWriteCloser(buildID string, ds datastore.Datastore) *DownloadWriteCloser {
	return &DownloadWriteCloser{
		BuildID:   buildID,
		Datastore: ds,
	}
}

// Write writes a log message to the database
func (dwn *DownloadWriteCloser) Write(b []byte) (int, error) {
	dwn.lock.Lock()
	defer dwn.lock.Unlock()

	s := string(b)

	// Check if we have the snapped line
	log.Println(s)
	if name := dwn.parseFilename(s); name != "" {
		dwn.filename = name
	}

	if err := dwn.Datastore.BuildLogCreate(dwn.BuildID, s); err != nil {
		return 0, err
	}
	return len(b), nil
}

func (dwn *DownloadWriteCloser) cleanFilename(filePath string) string {
	// Get the snap file name (without the extra text at the end)
	parts := strings.Split(filePath, ".snap")
	name := parts[0] + ".snap"
	return strings.Trim(name, "'")
}

// parseFilename extracts the produced snap file name from a snapcraft log line.
//
// snapcraft 2.x (old core18 build base) finished with:
//
//	Snapped 'name_version_arch.snap'
//
// snapcraft 9.x (core24/core26 build bases) finishes with:
//
//	Packed name_version_arch.snap
//
// Recognise both so the download step keeps working across the base upgrade.
func (dwn *DownloadWriteCloser) parseFilename(line string) string {
	for _, keyword := range []string{"Snapped ", "Packed "} {
		if idx := strings.Index(line, keyword); idx >= 0 {
			fields := strings.Fields(strings.TrimSpace(line[idx+len(keyword):]))
			if len(fields) > 0 {
				return dwn.cleanFilename(fields[0])
			}
		}
	}
	return ""
}

// Close is a noop to fulfill the interface
func (dwn *DownloadWriteCloser) Close() error {
	// Noop
	return nil
}

// Filename retrieves the filename of the snap
func (dwn *DownloadWriteCloser) Filename() string {
	dwn.lock.RLock()
	defer dwn.lock.RUnlock()

	return dwn.filename
}
