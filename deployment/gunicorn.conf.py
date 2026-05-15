import multiprocessing

# Server socket
bind = "0.0.0.0:8000"
backlog = 2048

# Worker processes
workers = multiprocessing.cpu_count() * 2 + 1
worker_class = "sync"
worker_connections = 1000
timeout = 120
keepalive = 5

# Logging
accesslog = "-"
errorlog = "-"
loglevel = "info"

# Process naming
proc_name = "dgd_consult"

# Server mechanics
daemon = False
pidfile = "/tmp/gunicorn.pid"

# SSL (configure in production)
# keyfile = "/path/to/keyfile"
# certfile = "/path/to/certfile"
