(function () {
  var dotnetEntry = document.getElementById('dgc-dotnet-entry');
  var dotnetHref = dotnetEntry ? dotnetEntry.getAttribute('href') : null;
  Blazor.start({
    loadBootResource: function (type, name) {
      if (type === 'dotnetjs' && name === 'dotnet.js' && dotnetHref && dotnetHref.indexOf('#[') === -1) {
        return dotnetHref;
      }
    }
  });
})();
